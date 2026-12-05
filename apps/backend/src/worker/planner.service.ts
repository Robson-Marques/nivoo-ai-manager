import { adoptionSummaries } from '../jobs/workflow/adoption-contract';
import { planFpsResume } from './planner/fps-resume';
import { validatedPlannerJob } from './planner/validated-job';
import { bindPlanningSource,readApprovedScope,readPlanningSource } from '../jobs/approved-scope';
import { SPECIALTY_HANDOFF_KIND } from '../jobs/workflow/specialty-handoff';
import { projectSessionMcp } from '../mcp/session-policy';
import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { copiarAnexosParaSessao } from '../conversations/attachments';
import { ehFalhaDeLogin,tipoDe } from '../accounts/connections';
import { softwareInterfaceEnabled } from '../specialties/scope';
import { VISUAL_DISCOVERY_KIND,VISUAL_DISCOVERY_TEXT,VISUAL_BRIEFING_KIND,VISUAL_CONFIRMED_KIND,visualDiscoveryForRequest,visualDiscoveryQuestions,visualDiscoveryIntent,visualRedesignIntent } from '../projects/visual-discovery';
import { GOLDFISH_SKILL,goldfishRequest } from '../specialties/software/goldfish';
import { assertLiteReceipt,liteFindings,liteDiffLedger,liteSpecContext,validateLiteSpecRevision,renderLiteSpecDecisions } from '../specialties/software/egm/lite-resolution';
import { liteRequest,litePlanTarget,liteDiffTarget,runLiteReview,renderLiteResult,type LiteIntake,type LiteResult } from '../specialties/software/egm/lite-review';
import { routeEgm,renderEgmRoute,previousEgmBaseline,executionChecklist } from '../specialties/software/egm/lite-routing';
import { AUTOMATIC_GOLDFISH_KIND,readAutoReview,automaticReviewMatches,type AutoReviewRequest } from '../specialties/software/egm/automatic-review';
import { createGoldfishDispatch,goldfishTransportSupported,loadGoldfishTarget,parseGoldfishTarget,renderGoldfishRun } from '../specialties/software/egm/review-http';
import { driftRequest,parseDriftDirectory,loadDriftIntake,runSemanticDrift,renderSemanticDrift } from '../specialties/software/egm/drift';
import { loopRequest,readLoopRecord,nextLoopRecord,assertLoopContinuation,renderLoopRecord,type LoopRecord } from '../specialties/software/egm/review-loop';
import { runGoldfishReview,type GoldfishPhaseRecord } from '../specialties/software/egm/review-pipeline';
import { assertReviewBinding,checkpointedGoldfishDispatch,createReviewCheckpoint,readReviewCheckpoint,reviewBinding,reviewTotals,type GoldfishCheckpoint } from '../specialties/software/egm/review-checkpoint';
import { goldfishMessageWriter } from '../specialties/software/egm/review-persistence';
import { approvedGoldfish,summarizeGoldfishExecution } from '../specialties/software/egm/resolution-execution';
import { bindGoldfishProofs,detectGoldfishGitDrift,renderGoldfishGitDrift } from '../specialties/software/egm/resolution-proof';
import { consolidateGoldfish,renderResolutionLedger,resolutionRequest,resolutionContext,readResolutionLedger,validateResolutionDecisions,renderResolutionDecisions,type ResolutionLedger } from '../specialties/software/egm/review-resolution';
import type { ExecutionResult } from '../providers/provider.interface';
import { plannerBinding,plannerCost,plannerReplay,readPlannerReceipt,type PlannerReceipt } from './planner/receipt';
import { SKILLS_VERSION } from '../specialties/skills';
import { measureAiCall } from './token-benchmark';
import { projectModel,projectModelReasoningEffort } from '../providers/project-model';
import { trocarParaReserva,markModelIncompatible } from '../projects/mover-trabalho';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { minimalEnv, runProcess } from '../common/exec';
import { JobsService } from '../jobs/jobs.service';
import { PrismaService } from '../prisma/prisma.service';
import { ProviderRegistry } from '../providers/provider-registry.service';
import { ClaimedTask, QueueService } from '../queue/queue.service';
import { SESSION_CONTEXT_DIR, WorkspaceService } from '../storage/workspace.service';
import { ArtifactStoreService } from '../storage/artifact-store.service';
import { jobsDaConversa } from '../conversations/jobs-da-conversa';
import { ConversationsService } from '../conversations/conversations.service';
import { historicoGit } from '../git/contexto-git';
import { assessModel } from '../providers/model-capabilities';
import { buildPlannerPrompt } from './planner/prompt';
import { plannerRepairRules } from './planner/contract';
import { extractJson,salvarTextoDaResposta,normalizarPerguntas } from './planner/response';
import { ProjectProfileService } from '../projects/project-profile.service';
import { registrarErro } from '../diagnostico/erros';
import { escreverArquivosDaMemoria, gravarNoProjeto } from '../memory/camadas';
import { CREDENCIAIS_DE_TESTE_OUTPUT, credenciaisDeTesteParaEntrega } from '../common/test-credentials';


/**
 * Responde mensagens da conversa do projeto. Roda no worker, numa CÓPIA DESCARTÁVEL da pasta principal
 * do projeto (com contexto/: padrões da base e conhecimento): a IA lê o que precisar, mas nada do que
 * fizer ali é aproveitado. Sempre com o perfil do projeto e a IA escolhida para ele.
 * Resultado: uma resposta em texto ou um plano (rascunho de job) que só vira trabalho com aprovação.
 */
@Injectable()
export class PlannerService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly queue: QueueService,
    private readonly registry: ProviderRegistry,
    private readonly workspace: WorkspaceService,
    private readonly jobs: JobsService,
    private readonly profiles: ProjectProfileService,
    private readonly artifacts: ArtifactStoreService,
    private readonly conversations: ConversationsService,
  ) {}

  private async credenciaisDoResultado(jobId: string): Promise<string | null> {
    const artifact = await this.prisma.artifact.findFirst({
      where: { jobId, name: CREDENCIAIS_DE_TESTE_OUTPUT, kind: 'FILE' },
      orderBy: { createdAt: 'desc' },
    });
    if (!artifact || artifact.sizeBytes > 32 * 1024) return null;
    const { content } = await this.artifacts.read(artifact.projectId, artifact.id);
    return credenciaisDeTesteParaEntrega(content.toString('utf8'));
  }

  async handle(task: ClaimedTask, workerId: string, signal: AbortSignal): Promise<void> {
    const msg = await this.prisma.conversationMessage.findUnique({
      where: { id: task.messageId! },
      include: { conversation: { include: { project: { include: { area: true } } } } },
    });
    if (!msg || msg.status !== 'PENDENTE') {
      await this.queue.complete(task.id, workerId, task.claims);
      return;
    }
    // Telemetria do planejamento: registrada no journalctl -u nivoo-worker.
    // Sem prompt, resposta, caminho privado ou chave de API no log.
    const entrouNoWorkerMs = Date.now();
    const registrarTempo = (evento: string, extras: Record<string, string | number | boolean | null | undefined> = {}) => {
      const agora = Date.now();
      console.info('[NIVOO_PLANO_TEMPO] ' + JSON.stringify({
        instante: new Date(agora).toISOString(),
        mensagemId: msg.id,
        conversaId: msg.conversationId,
        projetoId: msg.conversation.project.id,
        enviadaEm: msg.createdAt.toISOString(),
        desdeEnvioMs: Math.max(0, agora - msg.createdAt.getTime()),
        desdeEntradaWorkerMs: Math.max(0, agora - entrouNoWorkerMs),
        evento,
        ...extras,
      }));
    };
    registrarTempo('worker_recebeu', { tipo: msg.kind ?? 'normal' });
    // Uma resposta por vez em cada conversa: a mais antiga primeiro (ex.: a entrega de um trabalho chega
    // enquanto a IA ainda responde ao usuário).
    const antes = await this.prisma.conversationMessage.findFirst({
      where: { conversationId: msg.conversationId, status: 'PENDENTE', id: { not: msg.id }, createdAt: { lte: msg.createdAt } },
      orderBy: { createdAt: 'asc' },
    });
    if (antes && (antes.createdAt < msg.createdAt || antes.id < msg.id)) {
      registrarTempo('aguarda_resposta_anterior');
      await this.queue.requeue(task.id, workerId, task.claims, new Date(Date.now() + 5_000), 'espera a resposta anterior da conversa');
      return;
    }
    const project = msg.conversation.project;
    const planningSource={projectId:project.id,areaId:project.areaId,cutoff:msg.createdAt.toISOString(),visualRevision:project.visualProfileRevision};
    const writeMessage=goldfishMessageWriter(this.prisma,{messageId:msg.id,taskId:task.id,workerId,claims:task.claims},signal);
    const fail = async (texto: string) => {
      // Só se ainda estiver pendente: o usuário pode ter cancelado a resposta.
      registrarTempo('erro_antes_ou_sem_execucao', {
        codigo: texto.includes('limite de gasto') ? 'LIMITE_INTERNO' : texto.includes('não está conectada') ? 'PROVEDOR_INDISPONIVEL' : 'PREPARACAO',
      });
      if(msg.goldfishState!=null){
        const write=goldfishMessageWriter(this.prisma,{messageId:msg.id,taskId:task.id,workerId,claims:task.claims},signal);
        if(await write({status:'ERRO',kind:'erro',content:[texto,msg.content].filter(Boolean).join('\n\n'),completedAt:new Date()}))await this.queue.complete(task.id, workerId, task.claims);
        return;
      }
      if(await writeMessage({status:'ERRO',kind:'erro',content:texto,completedAt:new Date()}))await this.queue.complete(task.id,workerId,task.claims);
    };

    let receipt:PlannerReceipt|null;
    try{receipt=readPlannerReceipt(msg.planningState);}catch(e){return fail((e as Error).message);}
    if(!receipt&&msg.startedAt&&!msg.goldfishState&&(task.recovered||task.internalErrorCount>0))return fail('A chamada anterior foi interrompida sem confirmação integral. O resultado e o custo podem ter sido processados pelo provedor; não será disparada outra chamada automaticamente.');
    const specialtyResume=msg.kind===SPECIALTY_HANDOFF_KIND;
    const automaticReview=msg.kind===AUTOMATIC_GOLDFISH_KIND;
    let specialtyContext:string|null=null;
    let adoptionRequest='';
    if(specialtyResume){
      const previous=msg.jobId?await this.prisma.job.findFirst({where:{id:msg.jobId,projectId:project.id,status:'CONCLUIDO'},select:{id:true,approvedScope:true,mergedCommit:true}}):null;
      const scope=readApprovedScope(previous?.approvedScope,project.id);
      if(!scope||scope.conversationId!==msg.conversationId||project.area.template!=='studio-workflow'||project.visualProfileRevision!==scope.visual.revision)return fail('A retomada não pode ser feita com o contexto atual. Preserve a especialidade criada e solicite novo alinhamento do pedido original.');
      const newer=await this.prisma.conversationMessage.findFirst({where:{conversationId:msg.conversationId,role:'USUARIO',createdAt:{gt:new Date(scope.cutoff)}},select:{id:true}});
      if(newer)return fail('Há uma nova solicitação na conversa; a retomada anterior não foi executada.');
      let original=scope.request?.content??'';
      if(scope.request?.kind===VISUAL_CONFIRMED_KIND||scope.request?.kind===VISUAL_BRIEFING_KIND){
        const selection=await this.prisma.conversationMessage.findFirst({where:{conversationId:msg.conversationId,kind:VISUAL_DISCOVERY_KIND,createdAt:{lte:new Date(scope.cutoff)}},orderBy:[{createdAt:'desc'},{id:'desc'}],select:{createdAt:true}});
        if(selection){
          const request=await this.prisma.conversationMessage.findFirst({where:{conversationId:msg.conversationId,role:'USUARIO',createdAt:{lt:selection.createdAt}},orderBy:[{createdAt:'desc'},{id:'desc'}],select:{content:true}});
          if(request)original=request.content+'\nConfirmação visual: '+original;
        }
      }
      adoptionRequest=original;
      specialtyContext=['A especialidade local foi criada e incorporada no trabalho '+previous!.id+' (commit '+previous!.mergedCommit+').','O pedido original NÃO foi implementado. Leia o catálogo e a especialidade recém-criada. Use o histórico integral da conversa, incluindo a solicitação anterior à seleção visual, e o perfil já aprovado.','Faça o novo Relatório de alinhamento para implementar o pedido original, conforme specialty-creation.md e prompt-alinhamento.md. Não crie novamente a mesma especialidade, não faça uma revisão da entrega anterior e não declare software entregue. Se houver outra lacuna real, siga o método; se decisão material faltar, pergunte. Caso contrário, apresente plano de implementação e aguarde Fazer.','Pedido original e decisões vinculadas: '+original,'Alinhamento anterior: '+scope.alignment].join('\n');
    }

    // Compatibility for queued requests: make the same deterministic decision
    // before opening a provider session. No extra AI call.
    if(!receipt&&!specialtyResume&&!automaticReview&&msg.kind!=='entrega'&&project.visualProfile==null){
      const intercepted=await this.prisma.$transaction(async tx=>{
        await tx.$queryRaw`SELECT id FROM "Conversation" WHERE id = ${msg.conversationId} FOR UPDATE`;
        await tx.$queryRaw`SELECT id FROM "Project" WHERE id = ${project.id} FOR UPDATE`;
        const fresh=await tx.project.findUniqueOrThrow({where:{id:project.id},include:{area:true}});
        const current=await tx.conversationMessage.findFirst({where:{id:msg.id,status:'PENDENTE'},select:{id:true}});
        if(!current)return 'cancelled';
        const user=await tx.conversationMessage.findFirst({
          where:{conversationId:msg.conversationId,role:'USUARIO',createdAt:{lte:msg.createdAt}},orderBy:[{createdAt:'desc'},{id:'desc'}],select:{content:true,kind:true},
        });
        if(!user||user.kind===VISUAL_BRIEFING_KIND||user.kind===VISUAL_CONFIRMED_KIND||goldfishRequest(user.content)!==null||resolutionRequest(user.content)!==null||driftRequest(user.content)!==null||loopRequest(user.content)!==null||/^\/goldfish-lite(?:\s|$)/i.test(user.content.trim()))return 'continue';
        const reason=await visualDiscoveryForRequest(tx,fresh,msg.conversationId,user.content,msg.createdAt);
        registrarTempo('visual_discovery',{motivo:reason,base:fresh.area.template});
        if(reason!=='ask')return 'continue';
        await tx.conversationMessage.updateMany({where:{id:msg.id,status:'PENDENTE'},data:{
          status:'PRONTA',kind:VISUAL_DISCOVERY_KIND,content:VISUAL_DISCOVERY_TEXT,
          perguntas:visualDiscoveryQuestions(user.content,fresh.id,fresh.visualProfileRevision) as unknown as Prisma.InputJsonValue,
          costUsd:0,completedAt:new Date(),
        }});
        return 'intercepted';
      });
      if(intercepted!=='continue'){
        await this.queue.complete(task.id, workerId, task.claims);
        return;
      }
    }

    // Limite de gasto do projeto vale também para a conversa (trabalhos + respostas).
    let budgetExceeded=false;
    if (project.maxCostUsd !== null) {
      const [jobs, conversa] = await Promise.all([
        this.prisma.job.aggregate({ where: { projectId: project.id }, _sum: { costSpentUsd: true } }),
        this.prisma.conversationMessage.aggregate({ where: { conversation: { projectId: project.id } }, _sum: { costUsd: true } }),
      ]);
      const gasto = Number(jobs._sum.costSpentUsd ?? 0) + Number(conversa._sum.costUsd ?? 0);
      budgetExceeded=gasto>=Number(project.maxCostUsd);
      if (budgetExceeded&&!receipt) {
        return fail(`O projeto atingiu o limite de gasto (US$ ${gasto.toFixed(2)} de US$ ${Number(project.maxCostUsd).toFixed(2)}). Aumente o limite em Ajustes para continuar.`);
      }
    }

    // Explicit commands and server-authored, bounded post-delivery reviews use
    // the same isolated transport. Never derive an automatic review from chat prose.
    let goldfishScope:string|null=null;
    let autoRequest:AutoReviewRequest|null=null;
    let driftScope:string|null=null;
    let lite:LiteIntake|null=null;
    let loopParent:LoopRecord|null=null,loopParentId:string|null=null,loopLedger:ResolutionLedger|null=null,loopRepairRevision:string|null=null;
    let savedReview:GoldfishCheckpoint|null=null;
    let resolutionLedger:ResolutionLedger|null=null;
    let resolutionSourceId:string|null=null;
    let goldfishResolutionContext:string|null=null;
    let specResolution:{result:LiteResult;original:Prisma.JsonValue;reviewId:string;cutoff:string}|null=null;
    // Explicit FPS-only recovery is a deterministic continuation, not a
    // request for a language model to invent another assembly plan.
    if(automaticReview){
      try{
        autoRequest=readAutoReview(msg.goldfishState);
        const source=msg.jobId?await this.prisma.job.findFirst({where:{id:msg.jobId,projectId:project.id,status:'CONCLUIDO'},select:{id:true,approvedScope:true,mergedCommit:true}}):null;
        const scope=readApprovedScope(source?.approvedScope,project.id);
        if(!source||!scope||scope.conversationId!==msg.conversationId||scope.egmResolution||!softwareInterfaceEnabled(project.area)||!automaticReviewMatches(autoRequest,{jobId:source.id,projectId:project.id,conversationId:msg.conversationId,revision:source.mergedCommit,providerId:project.provider,model:projectModel(project,project.provider)??null,budgetConfigured:project.maxCostUsd!==null}))throw Error('Vínculo, provedor, modelo ou orçamento mudou; revisão automática não iniciada ou retomada.');
        if(!goldfishTransportSupported(tipoDe(project.provider)))throw Error('Transporte independente indisponível.');
        const newer=await this.prisma.conversationMessage.findFirst({where:{conversationId:msg.conversationId,role:'USUARIO',createdAt:{gt:new Date(scope.cutoff)}},select:{id:true}});
        if(newer)throw Error('Há pedido posterior do usuário; revisão automática não iniciada ou retomada.');
        goldfishScope='--mode '+autoRequest.preset+' "'+autoRequest.targetPath+'"';
        parseGoldfishTarget(goldfishScope);
        if(msg.goldfishState&&typeof msg.goldfishState==='object'&&!Array.isArray(msg.goldfishState)&&'binding' in msg.goldfishState){
          savedReview=readReviewCheckpoint(msg.goldfishState);
          if(savedReview.binding.revision!==autoRequest.revision||savedReview.binding.providerId!==autoRequest.providerId||savedReview.binding.model!==autoRequest.model)throw Error('Checkpoint automático divergente.');
        }else if(msg.startedAt)throw Error('Tentativa anterior sem checkpoint; nenhuma repetição automática.');
      }catch(e){return fail('Goldfish automático: '+(e as Error).message+' Trabalho entregue preservado.');}
    }
    if(!specialtyResume&&!automaticReview&&msg.kind!=='entrega'){
      const userMessage=await this.prisma.conversationMessage.findFirst({
        where:{conversationId:msg.conversationId,role:'USUARIO',createdAt:{lte:msg.createdAt}},
        orderBy:{createdAt:'desc'},select:{content:true},
      });
      adoptionRequest=userMessage?.content??'';
      goldfishScope=goldfishRequest(userMessage?.content??'');
      driftScope=driftRequest(userMessage?.content??'');
      try{
        const request=liteRequest(userMessage?.content??'');
        if(request){
          if(!softwareInterfaceEnabled(project.area))throw Error('EGM Lite disponível apenas em software.');
          const repo=this.workspace.projectDirs(project.dirKey).repo;
          if(request.mode==='lite-spec'){
            const source=await this.prisma.conversationMessage.findFirst({where:{id:request.id,conversationId:msg.conversationId,role:'ASSISTENTE',kind:'plano',status:'PRONTA',jobId:null,createdAt:{lt:msg.createdAt}},select:{plan:true}});
            const meta=readPlanningSource(source?.plan);
            if(!source?.plan||!meta||meta.projectId!==project.id||meta.areaId!==project.areaId||meta.visualRevision!==project.visualProfileRevision)throw Error('Plano não aprovado, válido e vinculado à conversa não encontrado.');
            if(routeEgm(source.plan as unknown as Parameters<typeof routeEgm>[0],project.area).route!=='lite')throw Error('Plano não pertence à rota Lite.');
            const requirement=await this.prisma.conversationMessage.findFirst({where:{conversationId:msg.conversationId,role:'USUARIO',createdAt:{lte:new Date(meta.cutoff)}},orderBy:[{createdAt:'desc'},{id:'desc'}],select:{content:true}});
            if(!requirement)throw Error('Requisito original indisponível.');
            const revision=await this.workspace.headCommit(repo);
            if(!revision)throw Error('Revisão de referência indisponível.');
            lite={...request,sourceId:request.id,revision,target:litePlanTarget(source.plan,requirement.content)};
          }else{
            const job=await this.prisma.job.findFirst({where:{id:request.id,projectId:project.id,status:'CONCLUIDO'},include:{objectives:{orderBy:{version:'desc'},take:1},steps:{orderBy:{order:'asc'}},criteria:true,attempts:{orderBy:{startedAt:'asc'},take:1,select:{contextStats:true}}}});
            const approved=readApprovedScope(job?.approvedScope,project.id);
            if(!job?.mergedCommit||!approved||approved.conversationId!==msg.conversationId||!approved.request||!job.objectives[0])throw Error('Trabalho incorporado com escopo aprovado nesta conversa não encontrado.');
            const plan={objective:job.objectives[0].text,defaultProvider:job.defaultProvider,steps:job.steps,criteria:job.criteria};
            const route=routeEgm(plan,project.area);
            if(route.route!=='lite')throw Error('Trabalho pertence à rota estrutural; não duplicar auditoria.');
            if(approved.egmResolution){
              const previous=await this.prisma.conversationMessage.findFirst({where:{id:approved.egmResolution.reviewMessageId,conversationId:msg.conversationId,role:'ASSISTENTE',status:'PRONTA'},select:{goldfishState:true}});
              const prior=readReviewCheckpoint(previous?.goldfishState);
              if(prior.binding.projectId!==project.id||prior.binding.conversationId!==msg.conversationId||prior.binding.messageId!==approved.egmResolution.reviewMessageId||prior.binding.preset!=='lite-diff'||prior.binding.revision!==approved.egmResolution.revision)throw Error('Remediação estrutural ou origem Lite não comprovada.');
              assertLiteReceipt(prior);
            }
            const initial=job.attempts[0]?.contextStats;
            const baseline=previousEgmBaseline(initial);
            const checklist=executionChecklist(plan,route,{planMessageId:approved.planMessageId,approvedAt:approved.approvedAt},baseline);
            if((initial as {egmExecution?:{scopeHash?:string}}|null)?.egmExecution?.scopeHash!==checklist.scopeHash)throw Error('Escopo do trabalho mudou ou não foi registrado antes da execução; diff Lite indisponível.');
            lite={...request,sourceId:request.id,revision:job.mergedCommit,target:await liteDiffTarget(repo,baseline,job.mergedCommit,litePlanTarget(plan,approved.request.content),signal)};
          }
        }
      }catch(e){return fail((e as Error).message);}
      const parentId=loopRequest(userMessage?.content??'');
      if(parentId!==null){
        try{
          if(!/^[0-9a-f-]{36}$/i.test(parentId))throw Error('Informe o ID da rodada anterior: /goldfish-loop <id>.');
          const previous=await this.prisma.conversationMessage.findFirst({where:{id:parentId,conversationId:msg.conversationId,role:'ASSISTENTE',status:'PRONTA',createdAt:{lt:msg.createdAt}},select:{goldfishState:true}});
          const state=readReviewCheckpoint(previous?.goldfishState);
          if(state.binding.projectId!==project.id||state.binding.messageId!==parentId||state.binding.conversationId!==msg.conversationId)throw Error('Rodada anterior não pertence ao projeto e conversa.');
          loopParent=readLoopRecord(state.loop);loopLedger=readResolutionLedger(state.resolution);loopParentId=parentId;
          if(loopParent.round>=5||loopParent.status==='converged'||loopParent.status==='cap')throw Error('Ciclo encerrado; nenhuma nova revisão iniciada.');
          const duplicate=await this.prisma.conversationMessage.findFirst({where:{conversationId:msg.conversationId,id:{not:msg.id},goldfishState:{path:['loop','parentMessageId'],equals:parentId}},select:{id:true}});
          if(duplicate)throw Error('Já existe uma rodada posterior registrada para esta revisão.');
          if(loopParent.open.length){
            const repairs=await this.prisma.job.findMany({where:{projectId:project.id,status:'CONCLUIDO',approvedScope:{path:['egmResolution','reviewMessageId'],equals:parentId}},select:{approvedScope:true,mergedCommit:true},orderBy:{finishedAt:'desc'},take:5});
            for(const repair of repairs){
              const approved=approvedGoldfish(repair.approvedScope);
              if(approved?.proofs?.length&&approved.revision===loopParent.revision&&repair.mergedCommit){loopRepairRevision=repair.mergedCommit;break;}
            }
            if(!loopRepairRevision)throw Error('Conclua a correção vinculada antes de repetir revisores.');
          }
          goldfishScope='--mode '+loopParent.preset+' "'+loopParent.targetPath+'"';
        }catch(e){return fail((e as Error).message);}
      }
      const resolveId=resolutionRequest(userMessage?.content??'');
      if(resolveId!==null){
        if(!softwareInterfaceEnabled(project.area))return fail('Resolução Goldfish disponível apenas em projetos de software.');
        if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(resolveId))return fail('Informe o identificador da revisão: /goldfish-resolve <id da revisão>.');
        const source=await this.prisma.conversationMessage.findFirst({where:{id:resolveId,conversationId:msg.conversationId,role:'ASSISTENTE',status:'PRONTA',createdAt:{lt:msg.createdAt}},select:{goldfishState:true}});
        if(!source?.goldfishState)return fail('Revisão concluída não encontrada nesta conversa.');
        try{
          const state=readReviewCheckpoint(source.goldfishState);
          if(state.binding.projectId!==project.id||state.binding.conversationId!==msg.conversationId||state.binding.messageId!==resolveId)throw Error('Vínculo da revisão inválido.');
          if(state.binding.preset==='lite-spec'){
            const result=assertLiteReceipt(state);
            if(!result||result.mode!=='lite-spec'||result.sourceId!==state.binding.liteSourceId||result.revision!==state.binding.revision||result.status!=='findings')throw Error('Revisão Lite inválida.');
            const original=await this.prisma.conversationMessage.findFirst({where:{id:result.sourceId,conversationId:msg.conversationId,role:'ASSISTENTE',kind:'plano',status:'PRONTA',jobId:null,approvedAt:null},select:{plan:true}});
            const meta=readPlanningSource(original?.plan);
            if(!original?.plan||!meta||meta.projectId!==project.id||meta.areaId!==project.areaId||meta.visualRevision!==project.visualProfileRevision)throw Error('Checklist original indisponível ou já aprovado.');
            const requirement=await this.prisma.conversationMessage.findFirst({where:{conversationId:msg.conversationId,role:'USUARIO',createdAt:{lte:new Date(meta.cutoff)}},orderBy:{createdAt:'desc'},select:{content:true}});
            if(!requirement)throw Error('Requisito original indisponível.');
            const expected=reviewBinding({...state.binding},litePlanTarget(original.plan,requirement.content),[]);
            assertReviewBinding(state,expected);
            if(await this.workspace.headCommit(this.workspace.projectDirs(project.dirKey).repo)!==result.revision)throw Error('A revisão de referência mudou; peça nova especificação antes de resolver.');
            specResolution={result,original:original.plan,reviewId:resolveId,cutoff:meta.cutoff};
            goldfishResolutionContext=liteSpecContext(result,original.plan,resolveId);
            adoptionRequest=requirement.content;
          }else{
          resolutionLedger=state.binding.preset==='lite-diff'?liteDiffLedger(assertLiteReceipt(state)):readResolutionLedger(state.resolution);
          if(resolutionLedger.revision!==state.binding.revision)throw Error('Revisão divergente do checkpoint.');
          goldfishResolutionContext=resolutionContext(resolutionLedger,resolveId);
          resolutionSourceId=resolveId;
          }
        }catch(e){return fail((e as Error).message);}
      }
      if(goldfishScope!==null||driftScope!==null||lite!==null){
        if(!softwareInterfaceEnabled(project.area))return fail('A revisão independente está disponível apenas em projetos de software.');
        try{if(driftScope!==null)parseDriftDirectory(driftScope);else if(!lite)parseGoldfishTarget(goldfishScope!);}catch(e){return fail((e as Error).message);}
        if(!goldfishTransportSupported(tipoDe(project.provider)))return fail('Goldfish indisponível nesta conexão. Nenhum provedor foi trocado nem sessão iniciada.');
        if(project.maxCostUsd!==null)return fail('O transporte Goldfish desta conexão não informa custo monetário completo por chamada. Com limite financeiro configurado, a revisão de várias sessões não será iniciada ou retomada. Nenhuma nova chamada foi realizada.');
        if(msg.goldfishState!=null){
          try{savedReview=readReviewCheckpoint(msg.goldfishState);}catch(e){return fail((e as Error).message);}
          const b=savedReview.binding;
          if(b.projectId!==project.id||b.conversationId!==msg.conversationId||b.messageId!==msg.id||b.providerId!==project.provider||b.model!==(projectModel(project,project.provider)??null))return fail('O vínculo da revisão mudou. Checkpoint e consumo preservados; nenhuma chamada repetida.');
        }else if(msg.startedAt){
          // Legacy messages have no durable call receipt. Never assume they
          // have not spent tokens.
          return fail('Revisão anterior sem checkpoint por revisor. Não será repetida automaticamente.');
        }
      }
      const recovery=!receipt&&goldfishScope===null&&driftScope===null&&lite===null&&!resolutionLedger&&!specResolution?await planFpsResume(this.prisma,this.workspace,project,msg.conversationId,userMessage?.content??''):null;
      if(recovery){
        const plan=bindPlanningSource(this.jobs.validatePlan({...recovery,defaultProvider:project.provider},project.area) as unknown as Prisma.InputJsonValue,planningSource);
        const saved=await this.prisma.conversationMessage.updateMany({
          where:{id:msg.id,status:'PENDENTE'},
          data:{status:'PRONTA',kind:'plano',content:'Vou recuperar a composição do trabalho anterior e renderizar somente na taxa de quadros solicitada. O vídeo anterior será preservado.',plan,completedAt:new Date(),costUsd:0},
        });
        if(saved.count)await this.seguirSozinho(project.id,msg.conversationId,msg.id,true);
        await this.queue.complete(task.id, workerId, task.claims);
        return;
      }
    }

    // A IA escolhida para o projeto conversa e trabalha; o perfil do projeto vale para qualquer uma.
    let providerId = project.provider;
    if (!this.registry.has(providerId)) return fail(`IA desconhecida: ${providerId}`);
    const iniciouStatusMs = Date.now();
    registrarTempo('consulta_status_inicio', { provedor: providerId });
    let status = await this.registry.status(providerId, 15_000);
    registrarTempo('consulta_status_fim', {
      provedor: providerId,
      duracaoMs: Date.now() - iniciouStatusMs,
      disponivel: status.available,
      limite429: status.errors.some((x) => /(?:HTTP\s*429|Too Many Requests)/i.test(x)),
    });
    let trocou='';
    const independentReview=goldfishScope!==null||driftScope!==null||lite!==null;
    const isolated=independentReview||resolutionLedger!==null||specResolution!==null;
    const comAnexos=independentReview?[]:await this.prisma.conversationMessage.findMany({
      where:{conversationId:msg.conversationId,role:'USUARIO',NOT:{attachments:{equals:Prisma.DbNull}}},
      orderBy:{createdAt:'desc'},select:{id:true,conversationId:true,attachments:true},
    });
    const hasImages=comAnexos.some(m=>Array.isArray(m.attachments)&&m.attachments.some(a=>!!a&&typeof a==='object'&&!Array.isArray(a)&&a.tipo==='imagem'));
    const reserveRequirements={preserveMcp:!isolated&&projectSessionMcp(providerId,project.id,'planning',{mensagemId:msg.id}).length>0,hasImages,pinnedReview:isolated};
    let assessment=assessModel(providerId,projectModel(project,providerId),status);
    if(!receipt&&!isolated&&(!status.available||assessment.state==='incompatible')){
      const rejected:string[]=[];
      const reserva=await trocarParaReserva(this.prisma,this.registry,project.id,providerId,reserveRequirements,{resourceFailure:!status.available,onSkip:(id,reason)=>rejected.push(id+': '+reason)});
      if(rejected.length)registrarTempo('reservas_ignoradas',{motivo:rejected.join('; ')});
      if(reserva){
        trocou='('+reserva.anterior+' estava indisponível ou incompatível; resposta encaminhada a '+reserva.nome+' / '+(reserva.model??'modelo padrão')+'. Preferência do projeto atualizada.)\n\n';
        providerId=reserva.id;project.provider=reserva.id;status=reserva.status;
        assessment=assessModel(providerId,projectModel(project,providerId),status);
        registrarTempo('status_reserva',{provedor:providerId,disponivel:status.available});
      }
    }
    if(!receipt&&!status.available)return fail('A IA deste projeto ('+status.label+') não está conectada: '+status.errors.join('; ')+'. Conecte-a ou escolha outra IA em Conexões; nenhuma reserva compatível disponível.');
    registrarTempo('capacidade_modelo',{provedor:providerId,modelo:assessment.model??'padrão',estado:assessment.state,motivo:assessment.reason});
    if(!receipt&&assessment.state==='incompatible')return fail('Modelo '+(assessment.model??'padrão')+' incompatível: '+assessment.reason+'. Nenhuma sessão de IA iniciada.');

    // Cópia descartável: pasta principal do projeto + contexto/ (padrões da base e conhecimento).
    const tmp = path.join(project.workspacePath, 'conversas-tmp', msg.id+'-claim-'+task.claims);
    fs.rmSync(tmp, { recursive: true, force: true });
    fs.mkdirSync(tmp, { recursive: true });
    try {
      const repo = this.workspace.projectDirs(project.dirKey).repo;
      let revision='main';
      if(resolutionLedger){
        const drift=await detectGoldfishGitDrift(repo,resolutionLedger.revision,resolutionLedger.targetPath,signal);
        if(drift.status!=='unchanged')return fail(renderGoldfishGitDrift(drift)+'\nRevise o documento na revisão atual antes de propor edições.');
      }
      if(goldfishScope!==null||driftScope!==null||lite!==null){
        if(autoRequest){
          const drift=await detectGoldfishGitDrift(repo,autoRequest.revision,autoRequest.targetPath,signal);
          if(drift.status!=='unchanged')return fail('Goldfish automático: revisão incorporada mudou; análise não repetida. '+renderGoldfishGitDrift(drift));
        }
        const rev=await runProcess('git',['-C',repo,'rev-parse','--verify',(savedReview?.binding.revision??autoRequest?.revision??lite?.revision??'main')+'^{commit}'],{cwd:tmp,env:minimalEnv(),timeoutMs:60_000});
        revision=rev.stdout.trim();
        if(rev.exitCode!==0||!/^[a-f0-9]{40,64}$/.test(revision))return fail('Não foi possível identificar a revisão da pasta principal para análise independente.');
        if(loopParent&&loopLedger){try{assertLoopContinuation(loopParent,loopLedger,loopRepairRevision,revision);}catch(e){return fail((e as Error).message);}}
        if(lite&&revision!==lite.revision)return fail('A revisão de origem Lite mudou; checkpoint preservado.');
        const snapshot=lite?{exitCode:0}:await runProcess('bash',['-c','set -o pipefail; git -C "$1" archive "$3" | tar -x -C "$2"','_',repo,tmp,revision],{cwd:tmp,env:minimalEnv(),timeoutMs:120_000});
        if(snapshot.exitCode!==0)return fail('Não foi possível preparar o snapshot para análise independente.');
        // Never prepare the regular planner context or profile for an isolated review.
        let intake:ReturnType<typeof loadGoldfishTarget>|null=null;
        let driftIntake:ReturnType<typeof loadDriftIntake>|null=null;
        try{if(driftScope!==null)driftIntake=loadDriftIntake(tmp,driftScope);else if(!lite)intake=loadGoldfishTarget(tmp,goldfishScope!);}catch(e){return fail('Goldfish: '+(e as Error).message);}
        const reviewRoot=fs.mkdtempSync(path.join(tmp,'goldfish-run-'));
        let cancelled=false;
        const binding=reviewBinding({projectId:project.id,conversationId:msg.conversationId,messageId:msg.id,providerId,model:projectModel(project,providerId)??null,revision,preset:lite?lite.mode:driftIntake?'drift':intake!.preset,...(lite?{liteSourceId:lite.sourceId}:{}),...(loopParentId?{continuationOf:loopParentId}:{})},lite?lite.target:driftIntake?{path:driftIntake.directory,content:JSON.stringify(driftIntake)}:intake!.target,lite||driftIntake?[]:intake!.baseline);
        const checkpoint={...(savedReview??createReviewCheckpoint(binding)),...(autoRequest?{automaticRequest:autoRequest}:{})};
        try{assertReviewBinding(checkpoint,binding);}catch(e){return fail((e as Error).message);}
        const writeReview=goldfishMessageWriter(this.prisma,{messageId:msg.id,taskId:task.id,workerId,claims:task.claims},signal);
        const persist=async(next:GoldfishCheckpoint)=>{
          const totals=reviewTotals(next);
          try{
            const ok=await writeReview({goldfishState:next as unknown as Prisma.InputJsonValue,costUsd:totals.costUsd});
            if(!ok)cancelled=true;
            return ok;
          }catch(e){cancelled=true;throw e;}
        };
        let captureUsage:(result:ExecutionResult)=>void=()=>undefined;
        const reports:GoldfishPhaseRecord[]=[];
        const configured=Number(process.env.NIVOO_PLANNER_TIMEOUT_SEC??900);
        const seconds=Number.isFinite(configured)&&configured>0?configured:900;
        const configuredTurns=Number(process.env.NIVOO_PLANNER_MAX_TURNS??20);
        const maxTurns=Number.isFinite(configuredTurns)?Math.min(20,Math.max(1,Math.floor(configuredTurns))):20;
        const transport=createGoldfishDispatch({
          provider:this.registry.get(providerId),providerType:tipoDe(providerId),root:reviewRoot,
          jobId:'conversa',stepId:msg.conversationId,model:projectModel(project,providerId),reasoningEffort:projectModelReasoningEffort(project,providerId,projectModel(project,providerId)),
          deadline:Date.now()+seconds*1000,maxTurns,
          canContinue:()=>!cancelled&&!signal.aborted,
          onLog:linha=>registrarTempo('goldfish_revisor_inicio',{provedor:providerId,revisor:linha}),
          invoke:async(req,meta)=>{
            const current=await this.prisma.conversationMessage.findFirst({where:{id:msg.id,status:'PENDENTE'},select:{id:true}});
            if(autoRequest){
              const fresh=await this.prisma.project.findUnique({where:{id:project.id},select:{provider:true,aiModels:true,maxCostUsd:true}});
              const newer=await this.prisma.conversationMessage.findFirst({where:{conversationId:msg.conversationId,role:'USUARIO',createdAt:{gt:msg.createdAt}},select:{id:true}});
              const head=await this.workspace.headCommit(repo);
              if(!fresh||fresh.provider!==autoRequest.providerId||(projectModel(fresh,fresh.provider)??null)!==autoRequest.model||fresh.maxCostUsd!==null||newer||head!==autoRequest.revision)return {exitCode:1,output:'',error:'Revisão automática interrompida: conexão, orçamento, pedido ou base mudou.',resourceUnavailable:true};
            }
            if(!current||signal.aborted){cancelled=true;return {exitCode:-1,output:'',interrupted:true};}
            if(!await writeReview({andamento:'Goldfish: fase '+meta.stage+' — '+meta.role})){cancelled=true;return {exitCode:-1,output:'',interrupted:true};}
            const result=await measureAiCall({projectId:project.id,provider:providerId,model:projectModel(project,providerId),phase:'goldfish',messageId:msg.id,attemptId:req.attemptId,skillsVersion:SKILLS_VERSION,skillIds:[GOLDFISH_SKILL.id],promptChars:req.instructions.length},()=>this.registry.get(providerId).execute(req));
            this.registry.registrarResultado(providerId,result.exitCode===0&&!result.resourceUnavailable,result.error);
            if(result.resourceUnavailable)await this.registry.recordRateLimit(providerId,result).catch(()=>undefined);
            registrarTempo('goldfish_revisor_fim',{provedor:providerId,fase:meta.stage,revisor:meta.role,tentativa:meta.attempt,codigoSaida:result.exitCode,recursoIndisponivel:!!result.resourceUnavailable});
            return result;
          },
          onUsage:async result=>{captureUsage(result);},
        });
        const journal=checkpointedGoldfishDispatch({checkpoint,dispatch:transport,save:persist,canContinue:()=>!cancelled&&!signal.aborted});
        captureUsage=journal.onUsage;
        try{
          if(!await writeReview({goldfishState:checkpoint as unknown as Prisma.InputJsonValue,startedAt:msg.startedAt??new Date(),costUsd:reviewTotals(checkpoint).costUsd},lite&&!savedReview?{conversationId:msg.conversationId,preset:lite.mode,sourceId:lite.sourceId,targetHash:binding.targetHash,revision}:undefined))return;
        }catch(e){return fail((e as Error).message);}
        registrarTempo('goldfish_inicio',{provedor:providerId,revisao:revision,modo:String(binding.preset),referencias:intake?.baseline.length??0});
        if(lite){
          const result=await runLiteReview(lite,journal.dispatch,signal);
          if(signal.aborted||cancelled)return;
          const totals=journal.totals();
          const ledger=result.mode==='lite-diff'&&result.status==='findings'?liteDiffLedger(result):undefined;
          const findings=result.status==='findings'?liteFindings(result.report):null;
          const saved=await writeReview({status:result.status==='incomplete'?'ERRO':'PRONTA',kind:result.status==='incomplete'?'erro':'resposta',content:renderLiteResult(result)+(findings?'\n\n'+findings.map(f=>f.id+' ['+f.priority+'] '+f.description).join('\n')+'\n\nTriagem e proposta de resolução: /goldfish-resolve '+msg.id:'')+'\n\nTentativas registradas: '+totals.calls+'; custo integral '+(totals.costKnown?'informado':'desconhecido')+'.',goldfishState:{...journal.state(),lite:result,...(ledger?{resolution:ledger}:{})} as unknown as Prisma.InputJsonValue,completedAt:new Date()});
          if(saved)await this.queue.complete(task.id, workerId, task.claims);
          return;
        }
        if(driftIntake){
          const drift=await runSemanticDrift({intake:driftIntake,revision,dispatch:journal.dispatch,signal,onDocument:async doc=>{
            if(!await writeReview({andamento:'Drift: '+doc.path+' — '+doc.status}))cancelled=true;
          }});
          if(signal.aborted||cancelled)return;
          const totals=journal.totals(),complete=!drift.pending.length&&drift.results.every(r=>r.status!=='not-run');
          const saved=await writeReview({status:complete?'PRONTA':'ERRO',kind:complete?'resposta':'erro',content:renderSemanticDrift(drift)+'\n\nTentativas registradas: '+totals.calls+'; custo integral '+(totals.costKnown?'informado':'desconhecido')+'.',goldfishState:{...journal.state(),drift} as unknown as Prisma.InputJsonValue,completedAt:new Date()});
          if(saved)await this.queue.complete(task.id, workerId, task.claims);
          return;
        }
        if(!intake)throw Error('Alvo Goldfish ausente.');
        let run:Awaited<ReturnType<typeof runGoldfishReview>>;
        try{
          run=await runGoldfishReview({preset:intake.preset,revision,target:intake.target,baseline:intake.baseline,signal,dispatch:journal.dispatch,onPhase:async phase=>{
            reports.push(phase);
            registrarTempo('goldfish_fase_fim',{fase:phase.stage,estado:phase.status,revisores:phase.reviewers.length});
            if(signal.aborted)return;
            const saved=await writeReview({content:reports.map(p=>p.markdown).join('\n\n'),andamento:'Goldfish: fase '+phase.stage+' — '+phase.status});
            if(!saved)cancelled=true;
          }});
        }catch(e){
          if(signal.aborted)return;
          if(await writeReview({status:'ERRO',kind:'erro',content:['Goldfish interrompido: '+(e as Error).message,...reports.map(p=>p.markdown)].join('\n\n'),completedAt:new Date()}))await this.queue.complete(task.id, workerId, task.claims);
          return;
        }
        if(signal.aborted||cancelled)return; // lease lost: do not overwrite the next worker.
        const totals=journal.totals();
        const resolution=consolidateGoldfish(run,intake.target.path);
        const loop=nextLoopRecord({messageId:msg.id,parentMessageId:loopParentId??undefined,parent:loopParent??undefined,ledger:resolution,preset:intake.preset,coverageLimited:intake.omitted.length>0});
        const accounting='Consumo registrado: '+totals.calls+' tentativa(s); '+totals.inputTokens+' tokens de entrada e '+totals.outputTokens+' de saída informados; '+(totals.tokensKnown?'contagem completa':'contagem parcial')+'.'+(totals.uncertain?' '+totals.uncertain+' tentativa(s) com resultado incerto; não repetidas.':'');
        const saved=await writeReview({
          status:run.status==='complete'?'PRONTA':'ERRO',kind:run.status==='complete'?'resposta':'erro',
          content:(autoRequest?'Revisão crítica automática complementar do trabalho '+autoRequest.jobId+'. Não é revisão integral nem nova autorização de edição.\n\n':'')+renderGoldfishRun(run,intake.omitted,totals.costKnown)+'\n\n'+renderResolutionLedger(resolution)+'\n\n'+renderLoopRecord(loop,msg.id)+'\n\n'+accounting+(resolution.ready&&resolution.actions.length?'\n\nPara avaliar os achados e propor correções: /goldfish-resolve '+msg.id:''),completedAt:new Date(),
          goldfishState:{...journal.state(),resolution,loop} as unknown as Prisma.InputJsonValue,
        });
        registrarTempo('goldfish_fim',{provedor:providerId,estado:run.status,gravada:saved,custoUsdInformado:totals.costUsd,custoIntegralConhecido:totals.costKnown,tentativasIncertas:totals.uncertain});
        if(saved)await this.queue.complete(task.id, workerId, task.claims);
        return;
      }else{
        await runProcess('bash', ['-c', 'git -C "$1" archive main | tar -x -C "$2"', '_', repo, tmp], { cwd: tmp, env: minimalEnv(), timeoutMs: 120_000 });
      }
      this.workspace.prepareSessionContext(project.area.slug, project.dirKey, tmp,project.area.retiredStudioWorkflow);
      // A cópia não tem .git: o histórico vai num arquivo (e o prompt explica que "not a git repository" é esperado).
      fs.writeFileSync(path.join(tmp, SESSION_CONTEXT_DIR, 'historico-git.txt'), await historicoGit(repo));
      // Instruções de agente do repositório do projeto: legíveis em contexto/repositorio/, inertes.
      const harness = (await runProcess('bash', ['-c', 'git -C "$1" ls-tree -r --name-only "$2"', '_', repo, revision], { cwd: tmp, env: minimalEnv(), timeoutMs: 60_000 })).stdout
        .split('\n')
        .filter((f) => f && f.split('/').some((seg) => WorkspaceService.HARNESS_FILES.includes(seg)));
      await this.workspace.hideRepoHarness(tmp, harness);
      this.workspace.sanitizeHarnessFiles(tmp);
      // Anexos da conversa (mais recentes primeiro): imagens para ver, documentos já em texto.
      const anexos = copiarAnexosParaSessao(this.workspace.projectDirs(project.dirKey).root, tmp, comAnexos);
      // Resultados dos trabalhos desta conversa (relatórios, inventários, planos em out/): ficam fora do repositório,
      // mas a IA precisa lê-los para apresentar a entrega e para seguir ("pode fazer a limpeza").
      const resultados = await this.artifacts.copiarResultados(project.id, await jobsDaConversa(this.prisma, msg.conversationId), path.join(tmp, SESSION_CONTEXT_DIR, 'resultados'));

      const profile = await this.profiles.build(project.id);
      const entrega = msg.kind === 'entrega' && msg.jobId ? await this.dadosDaEntrega(msg.jobId, project.dirKey) : null;
      let routedSkillIds:readonly string[]=[];
      const sessionMcp=projectSessionMcp(providerId,project.id,resolutionLedger||specResolution?'review':'planning',{mensagemId:msg.id});
      const prompt = await buildPlannerPrompt(this.prisma,this.workspace,this.registry,{conversationId:msg.conversationId,messageId:msg.id,messageCreatedAt:msg.createdAt,project,profileText:profile.text,anexos,entrega,providerId,resultados,worktree:tmp,specialtyContext,goldfishResolutionContext,mcpNames:sessionMcp.map(m=>m.nome)},ids=>{routedSkillIds=ids;registrarTempo('skills_selecionadas',{provedor:providerId,skillsVersion:SKILLS_VERSION,skillIds:ids.join(', '),quantidade:ids.length});});
      // Andamento ao vivo: a última atividade da IA vai para a mensagem (no máximo a cada 3 s), e a tela mostra.
      let ultimaGravacao = 0;
      let pendenteAndamento: string | null = null;
      let gravando: Promise<unknown> | null = null;
      const gravarAndamento = (linha: string) => {
        pendenteAndamento = linha.slice(0, 300);
        if (gravando || Date.now() - ultimaGravacao < 3000) return;
        ultimaGravacao = Date.now();
        const texto = pendenteAndamento;
        pendenteAndamento = null;
        gravando = writeMessage({andamento:texto})
          .catch(() => undefined)
          .finally(() => (gravando = null));
      };
      // Registrar quando a execução pelo provedor foi SOLICITADA.
      // Se um erro de configuração ocorrer antes, startedAt permanece null.
      const binding=plannerBinding([msg.id,msg.conversationId,project.id,project.areaId,project.visualProfileRevision,providerId,projectModel(project,providerId)??null,msg.createdAt.toISOString(),msg.kind,msg.jobId]);
      let previous:ExecutionResult|null;
      try{previous=plannerReplay(receipt,binding);}catch(e){return fail((e as Error).message);}
      const saveReceipt=async(next:PlannerReceipt,result?:ExecutionResult)=>{
        const ok=await writeMessage({planningState:JSON.parse(JSON.stringify(next)) as Prisma.InputJsonValue,
          ...(result?{costUsd:{increment:plannerCost(result)},sessionId:result.sessionId}:{}),startedAt:msg.startedAt??new Date()});
        if(ok)receipt=next;
        return ok;
      };
      if(!previous&&!await saveReceipt({version:1,binding,phase:'DISPATCHING'}))return;
      const iniciouIaMs = Date.now();
      registrarTempo('ia_chamada_inicio', { provedor: providerId, preparacaoMs: iniciouIaMs - entrouNoWorkerMs, promptBaseCaracteres:prompt.length,perfilCaracteres:profile.text.length });
      const result = previous??await measureAiCall({projectId:project.id,provider:providerId,model:projectModel(project,providerId),phase:'planner',messageId:msg.id,skillsVersion:SKILLS_VERSION,skillIds:routedSkillIds,promptChars:prompt.length},()=>this.registry.get(providerId).execute({
        jobId: 'conversa',
        stepId: msg.conversationId,
        attemptId: msg.id,
        instructions: prompt,
        context: '',
        cwd: tmp,
        outputDir: path.join(tmp, 'out'),
        systemPrompt: profile.text,
        mcp:sessionMcp,
        timeoutMs: Number(process.env.NIVOO_PLANNER_TIMEOUT_SEC ?? 900) * 1000,
        signal,
        options: {
          maxTurns: Math.min(20,Math.max(1,Number(process.env.NIVOO_PLANNER_MAX_TURNS ?? 20))),
          model: projectModel(project, providerId),
          reasoningEffort: projectModelReasoningEffort(project,providerId,projectModel(project,providerId)),
          // Imagens anexadas: quem aceita imagem pela linha de comando (ChatGPT/Codex) recebe-as direto também.
          images: anexos.filter((a) => a.tipo === 'imagem').map((a) => path.join(tmp, a.caminho)),
        },
        onLog: (linha) => gravarAndamento(linha),
      })).catch((e: unknown) => {
        registrarTempo('ia_chamada_excecao', { provedor: providerId, duracaoMs: Date.now() - iniciouIaMs, tipo: e instanceof Error ? e.name : 'erro' });
        throw e;
      });
      if(!previous&&!result.interrupted&&!await saveReceipt({version:1,binding,phase:'RETURNED',result},result))return;
      if(previous)registrarTempo('recibo_planejamento_reutilizado');
      registrarTempo('ia_chamada_fim', {
        provedor: providerId,
        duracaoMs: Date.now() - iniciouIaMs,
        codigoSaida: result.exitCode,
        recursoIndisponivel: !!result.resourceUnavailable,
        erroHttp: /\bHTTP\s*(\d{3})\b/i.exec(String(result.error ?? ''))?.[1] ?? null,
        respostaCaracteres: result.output?.length ?? 0,
        tokensEntrada: result.inputTokens ?? null,
        tokensSaida: result.outputTokens ?? null,
      });
      await gravando;
      if (result.interrupted) {
        // Lease perdido: outro worker vai assumir; nada é gravado aqui.
        return;
      }
      if(!previous&&result.resourceUnavailable)await this.registry.recordRateLimit(providerId,result).catch(()=>undefined);
      if(!previous)this.registry.registrarResultado(providerId, result.exitCode === 0 && !result.resourceUnavailable, result.error); // só o canal de erro, nunca o texto da IA (código e logs do projeto citam 401…)
      // A failed provider call can already have cost. Persist that cost in
      // the same transaction that changes the preference and requeues.
      if(!budgetExceeded&&!isolated&&(result.resourceUnavailable||result.stopReason==='model_incompatible')){
        if(result.stopReason==='model_incompatible')markModelIncompatible(providerId,assessment.model);
        const rejected:string[]=[];
        const reserva=await trocarParaReserva(this.prisma,this.registry,project.id,providerId,{...reserveRequirements,preserveMcp:sessionMcp.length>0},{resourceFailure:!!result.resourceUnavailable,onSkip:(id,reason)=>rejected.push(id+': '+reason),retry:{messageId:msg.id,taskId:task.id,workerId,claims:task.claims,signal,costUsd:0,clearPlanningReceipt:true}});
        if(rejected.length)registrarTempo('reservas_ignoradas',{motivo:rejected.join('; ')});
        if(reserva){
          registrarTempo('reencaminhada_para_reserva',{provedorAnterior:providerId,proximoProvedor:reserva.id,modelo:reserva.model??'padrão'});
          await this.prisma.conversationMessage.create({data:{conversationId:msg.conversationId,role:'ASSISTENTE',status:'PRONTA',kind:'sistema',content:reserva.anterior+' ficou indisponível ('+(result.error??'').slice(0,200)+'). Quem responde agora é '+reserva.nome+', que passou a ser a IA do projeto.'}}).catch(()=>undefined);
          return;
        }
      }
      let parsed = extractJson(result.output);
      registrarTempo('resposta_interpretada', { tipo: parsed?.tipo ?? (parsed ? 'json_sem_tipo' : 'sem_json'), temPlano: !!parsed?.job });
      let kind = 'resposta';
      let content = result.output.trim();
      let plan: Prisma.InputJsonValue | undefined;
      let erro: string | null = null;
      if (result.resourceUnavailable && ehFalhaDeLogin(result.error)) {
        erro = `A ${status.label} recusou o login (o acesso expirou ou foi revogado): ${result.error ?? ''}. Reconecte em "Conexões" ou continue com outra IA.`.trim();
      } else if (result.resourceUnavailable) erro = `IA indisponível no momento (limite ou login): ${result.error ?? ''}`.trim();
      else if (result.exitCode !== 0 && !result.sessionEnded) {
        const tempo = /^timeout após (\d+) ms/.exec(result.error ?? '');
        erro = tempo
          ? `A IA não respondeu em ${Math.round(Number(tempo[1]) / 60000)} minutos (o servidor dela pode estar lento ou sobrecarregado). Envie a mensagem de novo; se repetir, troque a IA do projeto no topo da conversa.`
          : `A IA não conseguiu responder: ${result.error ?? 'erro desconhecido'}`;
      }
      else if (!parsed && !content) {
        erro = result.sessionEnded
          ? 'A IA usou todos os passos desta resposta sem terminar (pedido grande demais para uma resposta). Envie "continue", ou peça por partes.'
          : 'A IA terminou sem responder nada. Envie a mensagem de novo; se repetir, troque a IA do projeto no topo da conversa.';
      } else if (parsed?.tipo === 'plano') {
        registrarTempo('validacao_plano_inicio', { etapas: Array.isArray(parsed.job?.steps) ? parsed.job.steps.length : 0 });
        try {
          // Quem trabalha é sempre a IA escolhida para o projeto.
          plan = validatedPlannerJob(this.jobs,parsed,providerId,project.area,anexos,project.visualProfile,adoptionRequest);
          if(resolutionLedger){
            const proposed=plan as unknown as {steps:Array<{key:string;instructions:string;provider?:string;verifyCommand?:string}>;criteria:Array<{key:string;kind:string;config:unknown}>};
            const decisions=validateResolutionDecisions(resolutionLedger,parsed,proposed.steps);
            bindGoldfishProofs(decisions,proposed.criteria,proposed.steps);
            for(const step of proposed.steps){
              const fixes=decisions.filter(d=>d.stepKey===step.key);
              if(step.provider==='local-shell')throw Error('A resolução não pode encaminhar achados diretamente a um executor shell.');
              step.instructions+='\n\nAchados Goldfish vinculados à revisão '+resolutionSourceId+' ('+resolutionLedger.revision+'): '+JSON.stringify(fixes)+'. Preserve o escopo aprovado; confirme a evidência no código antes de alterar. Não aplique itens contestados, escalados ou descartados.';
            }
          }
          const liteDecisions=specResolution?validateLiteSpecRevision(specResolution.result,specResolution.original,plan,parsed.egmLiteDecisions):null;
          registrarTempo('validacao_plano_aprovada');
          kind = 'plano';
          content = String(parsed.texto ?? 'Plano proposto.');
          if(specResolution&&liteDecisions){
            content+='\n\n'+renderLiteSpecDecisions(liteDecisions);
            plan={...(plan as unknown as Record<string,Prisma.InputJsonValue>),egmLiteSpec:{reviewMessageId:specResolution.reviewId,originalPlanId:specResolution.result.sourceId,revision:specResolution.result.revision,decisions:liteDecisions} as unknown as Prisma.InputJsonValue} as Prisma.InputJsonValue;
          }
          if(resolutionLedger){
            const decisions=validateResolutionDecisions(resolutionLedger,parsed,(plan as unknown as {steps:Array<{key:string}>}).steps);
            content+='\n\n'+renderResolutionDecisions(decisions);
            plan={...(plan as unknown as Record<string,Prisma.InputJsonValue>),egmResolution:{reviewMessageId:resolutionSourceId,revision:resolutionLedger.revision,decisions} as unknown as Prisma.InputJsonValue} as Prisma.InputJsonValue;
          }
        } catch (e: any) {
          // Um plano inválido não deve ser devolvido ao usuário para ele depurar JSON.
          // Uma única correção interna, com o erro exato do contrato, e nova validação.
          // Sem executar trabalho nem inventar limiares numéricos.
          const erroInicial = String(e?.response?.message ?? e?.message ?? 'plano inválido').slice(0, 700);
          registrarTempo('validacao_plano_reprovada', { tipoErro: e?.name ?? 'erro', motivoCodigo: /local-shell|renderizar-motion/.test(erroInicial) ? 'RENDER_MOTION' : 'OUTRA_VALIDACAO' });
          if(resolutionLedger||specResolution){
            plan=undefined;kind='resposta';content='A proposta de resolução não respeitou o contrato dos achados: '+erroInicial+'. Nenhuma edição foi autorizada. O registro da revisão permanece preservado.';
          }else{
          let reparoErro = erroInicial;
          gravarAndamento('Conferindo o plano: ajustando uma configuração inválida antes de apresentar.');
          try {
            const instrucaoReparo = [
              'Corrija SOMENTE a estrutura do plano JSON anterior. Não execute nada.',
              'O validador do backend rejeitou o plano por: ' + erroInicial,
              'Preserve objetivo, scripts e arquivos aprovados, etapas e seus comandos corretos.',
              'Use apenas valores comprovados. Em METRIC_THRESHOLD, config.value tem de ser um número real',
              'explicitamente derivado do requisito; caso contrário use FILE_EXISTS, ARTIFACT_PRESENT',
              'ou COMMAND com verificação determinística adequada, nunca invente uma métrica.',
              'Não retire critérios importantes nem troque uma checagem semântica por simples existência',
              'para forçar aprovação. Prefira um critério operacional que prove a entrega pretendida.',
              ...plannerRepairRules(erroInicial),
              'Responda SOMENTE um bloco JSON completo de tipo plano, com job íntegro.',
              'JSON ANTERIOR:',
              JSON.stringify(parsed),
            ].join('\n');
            if(receipt?.phase==='REPAIRING')throw Error('Reparo anterior sem confirmação; plano e recibo originais preservados.');
            const oldRepair=receipt?.phase==='REPAIRED'?receipt.repair:undefined;
            if(!oldRepair){
              if(budgetExceeded)throw Error('Limite financeiro atingido; nenhum novo reparo executado.');
              if(!await saveReceipt({version:1,binding,phase:'REPAIRING',result}))return;
            }
            const iniciouReparoMs = Date.now();
            registrarTempo('reparo_ia_inicio', { provedor: providerId });
            const reparo = oldRepair??await measureAiCall({projectId:project.id,provider:providerId,model:projectModel(project,providerId),phase:'repair',messageId:msg.id,skillsVersion:SKILLS_VERSION,promptChars:instrucaoReparo.length},()=>this.registry.get(providerId).execute({
              jobId: 'conversa', stepId: msg.conversationId, attemptId: msg.id,
              instructions: instrucaoReparo, context: '', cwd: tmp,
              outputDir: path.join(tmp, 'out'), systemPrompt: profile.text,
              mcp:[],
              timeoutMs: Math.min(180_000, Number(process.env.NIVOO_PLANNER_TIMEOUT_SEC ?? 900) * 1000),
              signal,
              options: {
                maxTurns: 3,
                model: projectModel(project, providerId),
                reasoningEffort: projectModelReasoningEffort(project,providerId,projectModel(project,providerId)),
              },
              onLog: (linha) => gravarAndamento(linha),
            }));
            if(!oldRepair&&!reparo.interrupted&&!await saveReceipt({version:1,binding,phase:'REPAIRED',result,repair:reparo},reparo))return;
            if(!oldRepair&&reparo.resourceUnavailable)await this.registry.recordRateLimit(providerId,reparo).catch(()=>undefined);
            registrarTempo('reparo_ia_fim', {
              provedor: providerId,
              duracaoMs: Date.now() - iniciouReparoMs,
              codigoSaida: reparo.exitCode,
              recursoIndisponivel: !!reparo.resourceUnavailable,
              erroHttp: /\bHTTP\s*(\d{3})\b/i.exec(String(reparo.error ?? ''))?.[1] ?? null,
              respostaCaracteres: reparo.output?.length ?? 0,
              tokensEntrada: reparo.inputTokens ?? null,
              tokensSaida: reparo.outputTokens ?? null,
            });
            if (reparo.interrupted || signal.aborted) return;
            if (reparo.exitCode !== 0 || reparo.resourceUnavailable) throw new Error(reparo.error ?? 'reparo indisponível');
            const corrigido = extractJson(reparo.output);
            registrarTempo('reparo_json_interpretado', { tipo: corrigido?.tipo ?? 'sem_json', temPlano: !!corrigido?.job });
            if (corrigido?.tipo !== 'plano' || !corrigido.job) throw new Error('A correção não retornou um plano estruturado');
            plan = validatedPlannerJob(this.jobs,corrigido,providerId,project.area,anexos,project.visualProfile,adoptionRequest);
            registrarTempo('reparo_plano_aprovado');
            parsed = corrigido;
            kind = 'plano';
            content = String(corrigido.texto ?? parsed.texto ?? 'Plano conferido e corrigido.');
          } catch (erroReparo: any) {
            reparoErro = String(erroReparo?.response?.message ?? erroReparo?.message ?? 'reparo inválido').slice(0, 700);
            registrarTempo('reparo_plano_falhou', { tipoErro: erroReparo?.name ?? 'erro', motivoCodigo: reparoErro.includes('não retornou um plano estruturado') ? 'JSON_NAO_E_PLANO' : 'OUTRO_ERRO' });
            kind = 'resposta';
            content = `A configuração do plano ainda está inválida e não será executada. Erro: ${reparoErro}. A versão anterior foi preservada. O Nivoo tentou uma correção interna, mas não conseguiu validá-la.`;
          }
          }
        }
      } else if (parsed?.tipo === 'resposta') {
        content = String(parsed.texto ?? '');
        if(specResolution)content='A triagem Lite não apresentou checklist revisado e classificação integral. Nenhuma decisão aceita; plano original preservado.';
        if(resolutionLedger){
          try{content+='\n\n'+renderResolutionDecisions(validateResolutionDecisions(resolutionLedger,parsed,[]));}
          catch(e){content='A avaliação Elephant não classificou todos os achados de forma válida: '+(e as Error).message+'. Nenhuma decisão foi aplicada.';}
        }
      } else if (!parsed && /```json|"tipo"\s*:/.test(result.output)) {
        // JSON sem conserto: recupera ao menos o texto da resposta e guarda a resposta original para o diagnóstico.
        const salvo = salvarTextoDaResposta(result.output);
        const antes = result.output.split('```json')[0].trim();
        registrarErro('worker', `resposta da IA com JSON ilegível (conversa ${msg.conversationId}, mensagem ${msg.id}); fim da resposta: ${result.output.slice(-3000)}`);
        content = salvo
          ? `${salvo}\n\n[Parte estruturada da resposta (plano, perguntas ou memória) veio quebrada e ficou de fora. Se faltar o plano, peça "mande o plano de novo".]`
          : `${antes}\n\n[A resposta da IA veio com o plano quebrado (JSON inválido) e não pôde ser lida. Peça "mande o plano de novo".]`.trim();
      }
      if (!erro && !resolutionLedger && !specResolution && Array.isArray(parsed?.memoria)) {
        const guardados = await this.saveMemory(project.id, msg.conversationId, msg.id, parsed.memoria);
        if (guardados.length) content = `${content}\n\nGuardei na memória do projeto: ${guardados.join('; ')}.`;
      }
      const perguntas = erro ? null : normalizarPerguntas(parsed?.perguntas);
      // Perguntas e plano juntos: o plano espera as respostas (senão dá para clicar em "Fazer" antes de responder e o
      // plano não leva as respostas em conta). A IA manda o plano de novo depois que o usuário responder.
      if (perguntas && plan) {
        plan = undefined;
        kind = 'resposta';
        content = `${content}\n\nDepois das suas respostas, eu mando o plano.`.trim();
      }
      if(plan){
        const summary=adoptionSummaries((plan as unknown as {criteria:Array<{key:string;kind:string;config:unknown}>}).criteria??[]);
        if(summary.length)content+='\n\n**Cobertura da adoção proposta neste plano**\n'+summary.map(s=>'- '+s).join('\n');
        const egmRoute=routeEgm(plan as unknown as Parameters<typeof routeEgm>[0],project.area);
        const egmNotice=renderEgmRoute(egmRoute);
        if(egmNotice)content+='\n\n'+egmNotice;
        if(egmRoute.route==='lite')content+='\nRevisão independente do checklist antes de Fazer: /goldfish-lite spec '+msg.id;
        plan=bindPlanningSource(plan,specResolution?{...planningSource,cutoff:specResolution.cutoff}:planningSource);
      }
      // A entrega continua sendo o relatório; se ela traz o plano do que falta, ele vira uma mensagem de plano à parte.
      const planoDaEntrega = msg.kind === 'entrega' && plan ? plan : undefined;
      // Entrega com resumo determinístico pré-gravado (conclusão de trabalho): o texto da IA é prepended ao
      // resumo (que carrega "Trabalho concluído…", arquivos e critérios). Se a sessão falhar, a entrega sai com
      // o resumo determinístico mesmo assim — a entrega NUNCA fica presa por falha da IA.
      const entregaSeed = (msg.kind === 'entrega' ? (msg.content ?? '') : '').trim();
      const corpoEntrega = (txt: string) => entregaSeed ? `${txt}\n\n${entregaSeed}`.trim() : txt;
      const entregaComResumo = erro && entregaSeed; // falha da IA, mas há resumo determinístico: entrega mesmo assim
      const gravada={count:(await writeMessage({
          status: (erro && !entregaComResumo) ? 'ERRO' : 'PRONTA',
          kind: (erro && !entregaComResumo) ? 'erro' : msg.kind === 'entrega' ? 'entrega' : kind,
          content: entregaComResumo ? entregaSeed : erro ?? (msg.kind === 'entrega' ? corpoEntrega(`${trocou}${content || ''}`.trim() || '(sem resposta)') : `${trocou}${content || '(sem resposta)'}`),
          plan: planoDaEntrega ? undefined : plan,
          ...(specialtyResume?{jobId:null}:{}),
          ...(perguntas ? { perguntas: perguntas as unknown as Prisma.InputJsonValue } : {}),
          sessionId: result.sessionId,
          completedAt: new Date(),
      }))?1:0};
      // Apenas a geração proprietária registra o resultado e o custo.
      registrarTempo('resposta_gravada', {
        gravada: gravada.count > 0,
        status: erro ? 'ERRO' : 'PRONTA',
        tipo: kind,
        custoUsd: result.costUsd ?? 0,
      });
      if (!gravada.count)return;
      if (gravada.count && !erro && plan && !resolutionLedger && !specResolution) {
        const alvo = planoDaEntrega
          ? (await this.prisma.conversationMessage.create({ data: { conversationId: msg.conversationId, role: 'ASSISTENTE', status: 'PRONTA', kind: 'plano', content: String(parsed?.texto ?? 'Plano do que falta.'), plan: planoDaEntrega, completedAt: new Date() } })).id
          : msg.id;
        await this.seguirSozinho(project.id, msg.conversationId, alvo, parsed?.continuacao === true);
      }
      await this.queue.complete(task.id, workerId, task.claims);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  }

  /**
   * Seguir até o fim: plano que CONTINUA um pedido já feito/aprovado nesta conversa (a próxima parte, ou depois das
   * respostas do usuário) começa sozinho, sem esperar o "Fazer" — se o projeto deixa (Ajustes: "seguir sozinho") e sem
   * passar de NIVOO_SEGUIR_MAX planos seguidos sem nenhuma mensagem do usuário (proteção contra laço).
   */
  private async seguirSozinho(projectId: string, conversationId: string, messageId: string, continuacao: boolean): Promise<void> {
    if (!continuacao) return;
    const modo=await this.prisma.project.findUnique({where:{id:projectId},select:{area:{select:{template:true}}}});
    if(modo?.area.template==='studio-workflow')return; // gate Fazer do método; slices do mesmo job continuam normalmente
    // Uma montagem de vídeo é uma entrega final, não a autorização para
    // criar e executar outra montagem automaticamente depois do resultado.
    const ultimaAprovacao = await this.prisma.conversationMessage.findFirst({
      where: { conversationId, jobId: { not: null }, approvedAt: { not: null } },
      orderBy: { createdAt: 'desc' },
      select: { jobId: true },
    });
    if (ultimaAprovacao?.jobId) {
      const anterior = await this.prisma.job.findUnique({
        where: { id: ultimaAprovacao.jobId },
        include: { steps: { select: { provider: true } } },
      });
      if (anterior?.status === 'CONCLUIDO' && anterior.steps.some(s => s.provider === 'juntar-videos')) return;
    }
    // Autocorreções de trabalhos que já falharam são sempre manuais: o
    // assistente apresenta o diagnóstico, mas não dispara um novo job sem Fazer.
    const mensagem = await this.prisma.conversationMessage.findUnique({
      where: { id: messageId }, select: { conversationId: true },
    });
    if (mensagem?.conversationId) {
      const ultimaEntrega = await this.prisma.conversationMessage.findFirst({
        where: { conversationId: mensagem.conversationId, kind: 'entrega', jobId: { not: null } },
        orderBy: { createdAt: 'desc' }, select: { jobId: true },
      });
      if (ultimaEntrega?.jobId) {
        const jobAnterior = await this.prisma.job.findUnique({
          where: { id: ultimaEntrega.jobId }, select: { status: true },
        });
        if (jobAnterior?.status === 'BLOQUEADO' || jobAnterior?.status === 'FALHOU') return;
      }
    }
    const projeto = await this.prisma.project.findUnique({ where: { id: projectId }, select: { seguirSozinho: true } });
    if (!projeto?.seguirSozinho) return;
    // Só continua o que o usuário já pediu: precisa existir um plano aprovado por ele nesta conversa.
    const aprovadoPeloUsuario = await this.prisma.conversationMessage.findFirst({ where: { conversationId, approvedAt: { not: null }, NOT: { approvedBy: { startsWith: 'Nivoo' } } } });
    if (!aprovadoPeloUsuario) return;
    const ultimaDoUsuario = await this.prisma.conversationMessage.findFirst({ where: { conversationId, role: 'USUARIO' }, orderBy: { createdAt: 'desc' } });
    // A choice of appearance or a new UI request is not an approval of its first plan.
    // Preserve automatic continuation after the user actually approves that request.
    if(ultimaDoUsuario&&(ultimaDoUsuario.kind===VISUAL_CONFIRMED_KIND||ultimaDoUsuario.kind===VISUAL_BRIEFING_KIND||visualDiscoveryIntent(ultimaDoUsuario.content)||visualRedesignIntent(ultimaDoUsuario.content))){
      const approval=await this.prisma.conversationMessage.findFirst({where:{conversationId,approvedAt:{gte:ultimaDoUsuario.createdAt},jobId:{not:null},NOT:{approvedBy:{startsWith:'Nivoo'}}},select:{id:true}});
      if(!approval)return;
    }
    const seguidos = await this.prisma.conversationMessage.count({
      where: { conversationId, approvedBy: { startsWith: 'Nivoo' }, ...(ultimaDoUsuario ? { createdAt: { gt: ultimaDoUsuario.createdAt } } : {}) },
    });
    const max = Number(process.env.NIVOO_SEGUIR_MAX ?? 8);
    if (seguidos >= max) {
      await this.prisma.conversationMessage.create({
        data: { conversationId, role: 'ASSISTENTE', status: 'PRONTA', kind: 'sistema', content: `Já foram ${seguidos} etapas seguidas sem você falar nada: este plano espera o seu "Fazer" para continuar.` },
      });
      return;
    }
    await this.conversations.approve(projectId, conversationId, messageId, { decidedBy: 'Nivoo (seguindo o seu pedido)' },true).catch(async (e) => {
      await this.prisma.conversationMessage.create({
        data: { conversationId, role: 'ASSISTENTE', status: 'PRONTA', kind: 'sistema', content: `Não consegui começar o próximo plano sozinho (${e?.message ?? e}); clique em "Fazer".` },
      });
    });
  }

  /**
   * Memória automática: decisões, preferências, fatos e pendências ditos na conversa viram memória do
   * projeto (fonte da verdade para todas as conversas e trabalhos seguintes). Deduplicada por conteúdo.
   */
  private async saveMemory(projectId: string, conversationId: string, messageId: string, itens: any[]): Promise<string[]> {
    const mapa: Record<string, 'DECISAO_APROVADA' | 'ARQUITETURA_RESTRICOES' | 'ESPECIFICACAO' | 'PENDENCIA'> = {
      DECISAO: 'DECISAO_APROVADA',
      PREFERENCIA: 'ARQUITETURA_RESTRICOES',
      FATO: 'ESPECIFICACAO',
      PENDENCIA: 'PENDENCIA',
    };
    const guardados: string[] = [];
    for (const it of itens.slice(0, 10)) {
      const category = mapa[String(it?.tipo ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase()];
      const titulo = String(it?.titulo ?? '').trim().slice(0, 200);
      const conteudo = String(it?.conteudo ?? it?.texto ?? '').trim().slice(0, 5000);
      if (!category || !titulo || !conteudo) continue;
      // Uma entrada por assunto: o mesmo título com conteúdo novo ATUALIZA (a versão anterior vai para o histórico).
      const gravado = await gravarNoProjeto(this.prisma, {
        projectId, category, title: titulo, content: conteudo, author: 'conversa',
        references: { origem: 'conversa', conversationId, messageId },
      });
      if (!gravado) continue;
      guardados.push(titulo);
    }
    if (guardados.length) await escreverArquivosDaMemoria(this.prisma, projectId);
    return guardados;
  }

  /** O que a IA precisa para apresentar a entrega: o trabalho e os arquivos que ele criou/alterou/apagou. */
  private async dadosDaEntrega(jobId: string, dirKey: string): Promise<string> {
    const job = await this.prisma.job.findUnique({ where: { id: jobId }, include: { objectives: { orderBy: { version: 'desc' }, take: 1 }, steps: { orderBy: { order: 'asc' } }, criteria: { include: { checks: { orderBy: { createdAt: 'desc' }, take: 1 } } }, attempts: { orderBy: { number: 'desc' }, take: 6 } } });
    if (!job) return '';
    let egmDelivery:string[]=[];
    try{
      const egm=approvedGoldfish(job.approvedScope);
      if(egm){
        const [attempts,checkpoints]=await Promise.all([
          this.prisma.attempt.findMany({where:{jobId},select:{id:true,stepId:true,number:true,status:true,exitCode:true,treeAfter:true}}),
          this.prisma.checkpoint.findMany({where:{jobId},select:{id:true,stepId:true,gitCommit:true,state:true,seq:true}}),
        ]);
        egmDelivery=summarizeGoldfishExecution(egm,job.steps,attempts,checkpoints,job.mergedCommit,job.status);
      }
    }catch(e){egmDelivery=['Rastreabilidade Goldfish indisponível: '+(e as Error).message+'. Não afirmar correção dos achados.'];}
    // Trabalho que PAROU (bloqueado/falhou): a IA recebe o erro para DIAGNOSTICAR e PROPOR UM PLANO que conserta.
    if (job.status === 'BLOQUEADO' || job.status === 'FALHOU' || job.status === 'AGUARDANDO_RECURSO') {
      const credenciais = await this.credenciaisDoResultado(jobId);
      const logs = await this.prisma.logEntry.findMany({ where: { jobId }, orderBy: { id: 'desc' }, take: 18 });
      const etapaRuim = job.steps.find((s) => ['BLOQUEADO', 'FALHOU', 'AGUARDANDO_RECURSO'].includes(s.status)) ?? job.steps[job.steps.length - 1];
      const tentativasDaEtapa = job.attempts.filter((a) => a.stepId === etapaRuim?.id).slice(0, 3);
      return [
        `${job.status === 'AGUARDANDO_RECURSO' ? 'O TRABALHO AGUARDA UM RECURSO/ARQUIVO (não foi concluído)' : 'O TRABALHO PAROU COM ERRO (não concluiu)'}: "${job.title}" — status ${job.status}${job.blockedReason ? ` (${job.blockedReason})` : ''}.`,
        `Objetivo do trabalho: ${job.objectives[0]?.text ?? ''}`,
        `Motivo da parada: ${(job.statusDetail ?? '').replace(/\s+/g, ' ').slice(0, 800) || '(sem detalhe)'}`,
        ...(credenciais ? ['', credenciais, 'Estas credenciais são sintéticas e foram verificadas na execução; use-as somente na prévia deste trabalho.'] : []),
        `Etapa com problema: "${etapaRuim?.title || etapaRuim?.key}" (executor ${etapaRuim?.provider ?? job.defaultProvider}).`,
        ...tentativasDaEtapa.map((a) => `- tentativa #${a.number}: ${a.status}${a.error ? ` — ${a.error.replace(/\s+/g, ' ').slice(0, 400)}` : ''}`),
        ...job.criteria.filter((c) => c.status !== 'APROVADO').map((c) => `- critério "${c.key}" (${c.kind}) ${c.status}: ${c.description.slice(0, 150)}${c.checks[0] ? ` — evidência: ${JSON.stringify(c.checks[0].evidence).slice(0, 300)}` : ''}`),
        `Últimas linhas do log:\n${logs.reverse().map((l) => `${l.level} ${l.source}: ${l.message.replace(/\s+/g, ' ').slice(0, 220)}`).join('\n')}`,
        '',
        ...egmDelivery,
        'SUA TAREFA AGORA (retomada): explique a causa, mas NÃO proponha criar outro trabalho só para corrigir uma etapa bloqueada.',
        'O mesmo job guarda checkpoints e etapas concluídas. Use o botão Continuar do trabalho existente DEPOIS de corrigir a causa.',
        'Em montagem bloqueada por TRILHA_NAO_LOCALIZADA, o Nivoo já procura o nome original nos uploads e artefatos do projeto.',
        'Se não encontrou: informe qual áudio original falta, quais candidatos constam do diagnóstico e que o usuário precisa',
        'enviar ou identificar a trilha correta; NÃO invente um novo nome de MP3 e NÃO gere outra composição 3D.',
        'Em erro técnico de script, o worker cria reparos na própria execução antes da terceira repetição idêntica.',
        'Se atingiu a terceira repetição do mesmo erro, explique o impedimento específico, sem mandar fazer três tentativas idênticas.',
        'Não marque "continuacao": true e não inicie outra execução automática após um bloqueio real sem recurso/correção.',
        'Só proponha trabalho NOVO quando houver objetivo realmente novo; não repita composição, vídeo, testes e custos já concluídos.',
      ].join('\n');
    }
    const arquivos = job.mergedCommit ? await this.workspace.arquivosDoCommit(dirKey, job.mergedCommit) : [];
    const nome: Record<string, string> = { A: 'novo', M: 'alterado', D: 'apagado', R: 'movido' };
    return [
      `Trabalho concluído e conferido: "${job.title}".`,
      `Objetivo: ${job.objectives[0]?.text ?? ''}`,
      `Arquivos (${arquivos.length}): ${arquivos.slice(0, 80).map((f) => `${f.path} (${nome[f.status] ?? f.status}${f.de ? ` de ${f.de}` : ''})`).join('; ') || 'nenhum arquivo mudou'}`,
      `Resultados gravados pela IA (out/, fora da pasta do projeto; o usuário abre na tela, em "Resultados"; você lê em contexto/resultados/${jobId.slice(0, 8)}/): ${
        (await this.artifacts.resultadosDosTrabalhos(job.projectId, [jobId])).filter((a) => a.name !== 'conferencia-regras.json').map((a) => `${a.name} (${a.sizeBytes} bytes)`).join('; ') || 'nenhum'
      }`,
      'Os resultados são o produto do trabalho tanto quanto os arquivos: apresente-os (o que contêm, os achados e as decisões pendentes).',
      ...egmDelivery,
      'Conferências que o SISTEMA rodou e passaram:',
      ...job.steps.filter((x) => x.status === 'CONCLUIDO' && x.verifyCommand && x.verifyCommand !== 'true').map((x) => `- etapa "${x.title || x.key}": ${x.verifyCommand!.slice(0, 300)}`),
      ...job.criteria.filter((c) => c.status === 'APROVADO').map((c) => `- critério "${c.key}" (${c.kind}): ${c.description.slice(0, 200)}`),
    ].join('\n');
  }

}

export { extractJson,salvarTextoDaResposta,normalizarPerguntas } from './planner/response';
