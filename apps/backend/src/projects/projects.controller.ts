import { BadRequestException, Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Query, Req, Res, ServiceUnavailableException } from '@nestjs/common';
import type { Request, Response } from 'express';
import * as fs from 'node:fs';
import { sendKnowledgeFile } from '../common/knowledge-upload';
import { ProjectsService } from './projects.service';
import { visualStyleCatalog } from './visual-style-catalog';
import { visualTypographyCatalog } from './visual-typography-catalog';
import { importGoogleFont, importedGoogleFontFile, previewGoogleFontFile, removeImportedGoogleFont, searchGoogleFonts } from './google-fonts';
import { visualTokenCatalog } from './visual-token-catalog';
import { visualBackgroundCatalog } from './visual-background-catalog';
import { visualGlassCompositionCatalog } from './visual-glass-composition-catalog';
import { visualLiquidGlassReferences } from './visual-liquid-references';
import { liquidGlassTemplate } from './liquid-glass-template';
import { liquidGlassComponents } from './liquid-glass-components';
import { PreviaService } from '../previa/previa.service';
import { VOZES_NARRACAO } from '../providers/vozes';
import { streamMedia } from '../common/media-stream';
import { KokoroTtsError, KokoroTtsService } from '../providers/kokoro-tts.service';
import { gerarNarracaoNvidia,nvidiaTtsConfigurado } from '../providers/magpie-tts.service';

@Controller('projects')
export class ProjectsController {
  constructor(
    private readonly projects: ProjectsService,
    private readonly previa: PreviaService,
    private readonly kokoro: KokoroTtsService,
  ) {}

  @Get()
  list() {
    return this.projects.list();
  }

  @Post()
  create(@Body() body: any) {
    return this.projects.create(body);
  }

  /** Catálogo de vozes da narração (para o seletor da tela): nome, gênero (feminina/masculina) e estilo. */
  @Get('vozes-narracao')
  vozes() {
    return VOZES_NARRACAO;
  }

  /** Estado do serviço local e vozes pt-BR realmente instaladas. */
  @Get('narracao/status')
  async statusDaNarracao() {
    return {...await this.kokoro.status(),nvidia:{configurado:nvidiaTtsConfigurado()}};
  }

  /** Catalog shared by the future visual selector and all project providers. */
  @Get('visual-styles')
  visualStyles() {
    return visualStyleCatalog();
  }

  @Get('visual-typography')
  visualTypography() {
    return visualTypographyCatalog();
  }

  @Get('visual-typography/google-catalog')
  async googleFontCatalog(@Query('q') query?:string) {
    return searchGoogleFonts(query ?? '');
  }

  @Post('visual-typography/google-catalog/:id/import')
  async importGoogleFont(@Param('id') id:string) {
    return importGoogleFont(id);
  }

  @Get('visual-typography/google-catalog/:id/preview')
  async previewGoogleFont(@Param('id') id:string, @Res() res:Response) {
    try {
      const file=await previewGoogleFontFile(id);
      return res.status(200).set({'Content-Type':'font/ttf','Cache-Control':'private, max-age=300'}).send(file.bytes);
    } catch (error) {
      throw new BadRequestException(error instanceof Error?error.message:'Não foi possível pré-visualizar a família.');
    }
  }

  @Delete('visual-typography/google-catalog/:id')
  removeGoogleFont(@Param('id') id:string) {
    try {
      return removeImportedGoogleFont(id);
    } catch (error) {
      throw new BadRequestException(error instanceof Error?error.message:'Não foi possível excluir a família.');
    }
  }

  @Get('visual-typography/google-catalog/:id/file')
  googleFontFile(@Param('id') id:string, @Res() res:Response) {
    const file=importedGoogleFontFile(id);
    if(!file)return res.status(404).json({message:'Esta família ainda não está instalada localmente.'});
    return res.status(200).set({'Content-Type':'font/ttf','Cache-Control':'private, max-age=31536000, immutable'}).send(fs.readFileSync(file.path));
  }

  @Get('visual-tokens')
  visualTokens() {
    return visualTokenCatalog();
  }

  @Get('visual-backgrounds')
  visualBackgrounds() {
    return visualBackgroundCatalog();
  }

  @Get('visual-glass-compositions')
  visualGlassCompositions() {
    return visualGlassCompositionCatalog();
  }

  @Get('visual-liquid-references')
  visualLiquidReferences() {
    return visualLiquidGlassReferences();
  }

  /** Local CSS bundle, delivered as JSON text, never executed by the API. */
  @Get('visual-templates/liquid-glass')
  liquidGlass() {
    return liquidGlassTemplate();
  }

  @Get('visual-templates/liquid-glass/components')
  liquidGlassComponentLibrary() {
    return liquidGlassComponents();
  }

  @Get(':pid')
  get(@Param('pid', ParseUUIDPipe) pid: string) {
    return this.projects.get(pid);
  }

  @Patch(':pid')
  update(@Param('pid', ParseUUIDPipe) pid: string, @Body() body: any) {
    return this.projects.update(pid, body);
  }

  /** Replace/reset an explicitly chosen visual profile with optimistic concurrency. */
  @Patch(':pid/visual-profile')
  updateVisualProfile(@Param('pid', ParseUUIDPipe) pid: string, @Body() body: unknown) {
    return this.projects.updateVisualProfile(pid, body);
  }

  /** Amostra curta para escolher voz e conferir pronúncia antes de renderizar o vídeo. */
  @Post(':pid/narracao/teste')
  async testarNarracao(@Param('pid', ParseUUIDPipe) pid: string, @Body() body: any, @Res() res: Response) {
    const projeto = await this.projects.get(pid);
    if (projeto.motorNarracao !== 'kokoro' && projeto.motorNarracao !== 'nvidia') throw new BadRequestException('A amostra está disponível para Kokoro e NVIDIA');
    const texto = String(body?.texto ?? 'Olá. Esta é uma amostra da narração do seu vídeo.').trim().slice(0, 500);
    let audio: Awaited<ReturnType<KokoroTtsService['gerar']>>;
    try {
      audio = projeto.motorNarracao==='nvidia'
        ? await gerarNarracaoNvidia(texto,projeto.vozNarracao,(projeto.pronunciasNarracao??{}) as Record<string,string>)
        : await this.kokoro.gerar(texto, projeto.vozNarracao, projeto.velocidadeNarracao, (projeto.pronunciasNarracao ?? {}) as Record<string, string>);
    } catch (e: any) {
      if (e instanceof KokoroTtsError && e.indisponivel) throw new ServiceUnavailableException(e.message);
      throw new BadRequestException(e?.message ?? String(e));
    }
    res.setHeader('Content-Type', audio.mime);
    res.setHeader('Content-Length', String(audio.bytes.length));
    res.setHeader('Cache-Control', 'no-store');
    res.send(audio.bytes);
  }

  @Delete(':pid')
  async remove(@Param('pid', ParseUUIDPipe) pid: string) {
    await this.previa.desligar(pid).catch(() => undefined); // a prévia não fica rodando sem projeto
    return this.projects.remove(pid);
  }

  @Post(':pid/rules')
  rules(@Param('pid', ParseUUIDPipe) pid: string, @Body() body: any) {
    return this.projects.newRules(pid, body);
  }

  // Vídeos do projeto (modo edição): enviar por streaming (arquivo grande), listar, baixar e apagar. Fora do git.
  @Get(':pid/videos')
  videos(@Param('pid', ParseUUIDPipe) pid: string) {
    return this.projects.videos(pid);
  }

  @Post(':pid/videos')
  async enviarVideo(@Param('pid', ParseUUIDPipe) pid: string, @Query('nome') nome: string, @Req() req: Request) {
    return this.projects.salvarVideo(pid, nome, req);
  }

  /** Upload em PEDAÇOS (arquivo grande, robusto): cada pedaço termina rápido; o último (final=1) fecha o vídeo. */
  @Post(':pid/videos/chunk')
  async enviarPedacoDeVideo(
    @Param('pid', ParseUUIDPipe) pid: string,
    @Query('nome') nome: string,
    @Query('id') id: string,
    @Query('offset') offset: string,
    @Query('tamanho') tamanho: string | undefined,
    @Query('final') final: string,
    @Req() req: Request,
  ) {
    return this.projects.salvarPedacoDeVideo(pid, nome, id, Number(offset), tamanho === undefined ? undefined : Number(tamanho), final === '1' || final === 'true', req);
  }

  /** Envia um .zip (streaming) e o servidor extrai todos os vídeos de dentro para a mídia do projeto. */
  @Post(':pid/videos/zip')
  async enviarZipDeVideos(@Param('pid', ParseUUIDPipe) pid: string, @Query('nome') nome: string, @Req() req: Request) {
    return this.projects.salvarVideoZip(pid, nome, req);
  }

  /** Procura vídeos que o usuário colocou na pasta do projeto no servidor (SCP/FTP) e os importa para a mídia. */
  @Post(':pid/videos/importar-da-pasta')
  importarVideosDaPasta(@Param('pid', ParseUUIDPipe) pid: string) {
    return this.projects.importarVideosDaPasta(pid);
  }

  @Delete(':pid/videos/:vid')
  apagarVideo(@Param('pid', ParseUUIDPipe) pid: string, @Param('vid') vid: string) {
    return this.projects.apagarVideo(pid, vid);
  }

  @Get(':pid/midia/content')
  async midiaContent(@Param('pid', ParseUUIDPipe) pid: string, @Query('path') caminho: string, @Req() req: Request, @Res() res: Response) {
    const abs = await this.projects.arquivoDeMidia(pid, caminho);
    const tipo = /\.png$/i.test(abs) ? 'image/png' : /\.jpe?g$/i.test(abs) ? 'image/jpeg' : /\.webp$/i.test(abs) ? 'image/webp' : /\.webm$/i.test(abs) ? 'video/webm' : /\.mov$/i.test(abs) ? 'video/quicktime' : /\.mp3$/i.test(abs) ? 'audio/mpeg' : /\.(wav|flac)$/i.test(abs) ? 'audio/wav' : /\.(m4a|aac)$/i.test(abs) ? 'audio/mp4' : /\.ogg$/i.test(abs) ? 'audio/ogg' : 'video/mp4';
    streamMedia(req, res, abs, tipo);
  }

  @Get(':pid/conferencia-env')
  conferenciaEnv(@Param('pid', ParseUUIDPipe) pid: string) {
    return this.projects.variaveisDaConferencia(pid);
  }

  @Post(':pid/conferencia-env')
  gravarConferenciaEnv(@Param('pid', ParseUUIDPipe) pid: string, @Body() body: any) {
    return this.projects.gravarVariavelDaConferencia(pid, body);
  }

  @Get(':pid/rules/history')
  rulesHistory(@Param('pid', ParseUUIDPipe) pid: string) {
    return this.projects.rulesHistory(pid);
  }

  @Post(':pid/knowledge/import')
  importKnowledge(@Param('pid', ParseUUIDPipe) pid: string, @Body() body: any) {
    return this.projects.importKnowledge(pid, body);
  }

  @Get(':pid/knowledge/file')
  async knowledgeFile(@Param('pid', ParseUUIDPipe) pid: string, @Query('path') p: string, @Res() res: Response) {
    sendKnowledgeFile(res, p, await this.projects.knowledgeFile(pid, p));
  }

  @Delete(':pid/knowledge/file')
  deleteKnowledge(@Param('pid', ParseUUIDPipe) pid: string, @Query('path') p: string, @Query('by') by?: string) {
    return this.projects.deleteKnowledge(pid, p, by);
  }

  /** Arquivos da pasta principal do projeto (tudo o que os trabalhos concluídos incorporaram). */
  @Get(':pid/files')
  files(@Param('pid', ParseUUIDPipe) pid: string) {
    return this.projects.files(pid);
  }

  @Get(':pid/files/content')
  async fileContent(@Param('pid', ParseUUIDPipe) pid: string, @Query('path') p: string, @Res() res: Response) {
    sendKnowledgeFile(res, p, await this.projects.fileContent(pid, p));
  }
}
