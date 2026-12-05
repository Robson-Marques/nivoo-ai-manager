/** UI regression: a historical result opens directly, and the mobile composer stays usable. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');

const projectId = '11111111-1111-4111-8111-111111111111';
const oldJobId = '22222222-2222-4222-8222-222222222222';
const latestJobId = '33333333-3333-4333-8333-333333333333';
const conversationId = '44444444-4444-4444-8444-444444444444';
const project = { id: projectId, name: 'Validar', provider: 'codex-cli', area: { id: 'area', slug: 'studio-workflow', name: 'Software — Studio Workflow' } };
const oldJob = { id: oldJobId, title: 'Resultado anterior', status: 'AGUARDANDO_APROVACAO', steps: [{ status: 'CONCLUIDO' }],
  approvals: [{ id: 'approval', kind: 'CRITERIO_SUBJETIVO', status: 'PENDENTE', presentation: 'application', description: 'Confira a aplicação' }] };
const message = { id: 'message', role: 'ASSISTENTE', kind: 'plano', status: 'CONCLUIDO', content: '', plan: { steps: [] }, jobId: oldJobId,
  createdAt: '2026-12-03T13:00:00Z', completedAt: '2026-12-03T13:01:00Z' };

async function run() {
  const executablePath = process.env.CHROME_BIN || (process.platform === 'win32'
    ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
    : chromium.executablePath());
  const browser = await chromium.launch({ executablePath, headless: true });
  try {
    for (const mobile of [false, true]) {
      const context = await browser.newContext({ viewport: mobile ? { width: 393, height: 852 } : { width: 1360, height: 850 }, isMobile: mobile, hasTouch: mobile });
      const page = await context.newPage();
      let state = { estado: 'parada', sourceJobId: null, url: null, enderecoConfigurado: true };
      const starts = [];
      const frameSizes = [];
      const frameTimes = [];
      const errors = [];
      page.on('pageerror', error => errors.push(error.stack || error.message));
      await page.route('**/api/**', async route => {
        const request = route.request();
        const path = new URL(request.url()).pathname.slice(4);
        let data;
        if (path === '/projects') data = [project];
        else if (path === `/projects/${projectId}`) data = project;
        else if (path === `/projects/${projectId}/conversations`) data = [{ id: conversationId, title: 'Teste de interface', projectId }];
        else if (path === `/projects/${projectId}/conversations/${conversationId}`) data = { id: conversationId, title: 'Teste de interface', messages: [message] };
        else if (path === `/projects/${projectId}/jobs/${oldJobId}`) data = oldJob;
        else if (path === `/projects/${projectId}/previa/fontes`) data = [{ id: latestJobId, title: 'Resultado recente', status: 'BLOQUEADO' }];
        else if (path === `/projects/${projectId}/previa/ligar`) {
          const jobId = request.postDataJSON().jobId;
          starts.push(jobId);
          state = { estado: 'no-ar', sourceJobId: jobId, sourceCommit: 'a'.repeat(40), sourceInspection: jobId===latestJobId, url: '/mock-preview', visualizador: mobile, enderecoConfigurado: true };
          data = state;
        } else if (path === `/projects/${projectId}/previa/visualizador/quadro`) {
          frameSizes.push(request.postDataJSON().tamanho);
          frameTimes.push(Date.now());
          if (mobile && frameSizes.length === 2) { await route.abort('failed'); return; }
          await route.fulfill({ status: 200, contentType: 'image/png', body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/lXcAAAAASUVORK5CYII=', 'base64') });
          return;
        } else if (path === `/projects/${projectId}/previa`) data = state;
        else if (path === '/system/workers') data = [{ online: true }];
        else if (path === '/accounts/codex-cli/models') data = { opcoes: [] };
        else if (['/accounts', '/areas'].includes(path)) data = [];
        else data = [];
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(data) });
      });
      await page.route('**/mock-preview', route => route.fulfill({ status: 200, contentType: 'text/html', body: '<h1>Resultado anterior</h1>' }));
      await page.goto(`http://127.0.0.1:5173/p/${projectId}/c/${conversationId}`);
      await page.getByRole('button', { name: 'Abrir este resultado na prévia' }).click();
      const sourceSelect = page.locator(mobile ? '.previa-opcoes-mobile select' : '.previa-acoes-desktop select');
      if (mobile) await page.locator('.previa-opcoes-mobile > summary').click();
      await sourceSelect.waitFor();
      assert.deepEqual(starts, [oldJobId], 'o botão deve abrir o trabalho histórico, não o mais recente');
      assert.equal(await sourceSelect.inputValue(), oldJobId);
      assert.equal(await sourceSelect.locator('option', { hasText: 'Inspecionar resultado não incorporado: Resultado recente' }).count(), 1);
      assert.equal(await sourceSelect.locator('option', { hasText: 'Resultado aberto para inspeção' }).count(), 1);
      if (mobile) assert.equal(await page.locator('.previa-opcoes-mobile').getAttribute('open'), '');
      const abriuConflito = page.waitForResponse(response => response.url().endsWith(`/projects/${projectId}/previa/ligar`) && response.request().postDataJSON()?.jobId === latestJobId);
      await sourceSelect.selectOption(latestJobId);
      await abriuConflito;
      if (mobile) assert.equal(await page.locator('.previa-opcoes-mobile').getAttribute('open'), null, 'ao selecionar uma versão, o menu deve fechar');
      assert.equal(await page.getByText(/Inspecionando resultado não incorporado/).count(), 1);
      await page.waitForTimeout(1800);
      assert.deepEqual(starts, [oldJobId, latestJobId], 'a atualização automática não pode trocar o trabalho escolhido');
      if (mobile) {
        const preview = await page.locator('.conversa > .previa').boundingBox();
        assert.ok(preview && preview.height >= 700 && preview.width >= 390, `prévia deveria ocupar a tela: ${JSON.stringify(preview)}`);
        assert.equal(await page.locator('.previa-mobile-titulo').isVisible(), true, 'a prévia deve ter cabeçalho móvel próprio');
        assert.equal(await page.locator('.previa-acoes-desktop').isVisible(), false, 'a barra completa não deve ocupar a tela móvel');
        const compactHeader = await page.locator('.conversa > .previa > .previa-barra').boundingBox();
        assert.ok(compactHeader && compactHeader.height <= 60, `cabeçalho móvel deve ser compacto: ${JSON.stringify(compactHeader)}`);
        assert.equal(await page.locator('.conversa-col').isVisible(), false, 'o chat não deve ocupar metade da tela');
        await page.locator('.previa-remota-tela img').waitFor({ state: 'visible' });
        assert.ok(frameSizes.length >= 2, 'a prévia deve se recuperar sozinha após uma captura falhar');
        assert.equal(frameSizes[0], 'celular');
        assert.ok(frameTimes[2] - frameTimes[1] >= 1000, `a reconexão deve aguardar o backoff: ${frameTimes}`);
      } else {
        assert.equal(await page.locator('.previa-moldura iframe').isVisible(), true);
      }
      await page.getByRole('button', { name: mobile ? 'Voltar à conversa' : 'Fechar a prévia' }).click();
      const abrirPrincipal = page.waitForResponse(response => response.url().endsWith(`/projects/${projectId}/previa/ligar`) && response.request().postDataJSON()?.jobId === null);
      await page.locator('button[title="Ver o site ou sistema do projeto rodando, ao lado da conversa"]').click();
      await abrirPrincipal;
      assert.deepEqual(starts, [oldJobId, latestJobId, null], 'a prévia geral deve abrir a versão principal');
      assert.equal(await sourceSelect.inputValue(), '');
      if (mobile) {
        await page.getByRole('button', { name: 'Voltar à conversa' }).click();
        await page.locator('.entrada textarea').waitFor({ state: 'visible' });
        await page.evaluate(() => document.documentElement.style.setProperty('--nivoo-visual-height', '560px'));
        const geometry = await page.evaluate(() => {
          const composer = document.querySelector('.entrada').getBoundingClientRect();
          const textarea = document.querySelector('.entrada textarea').getBoundingClientRect();
          return { composerBottom: composer.bottom, textareaBottom: textarea.bottom, width: document.documentElement.scrollWidth, viewportWidth: innerWidth };
        });
        assert.ok(geometry.composerBottom <= 561 && geometry.textareaBottom <= 561, `composer oculto: ${JSON.stringify(geometry)}`);
        assert.ok(geometry.width <= geometry.viewportWidth, `rolagem lateral: ${JSON.stringify(geometry)}`);
        await page.locator('.entrada textarea').fill('Mensagem de teste');
        await page.getByRole('button', { name: 'Enviar mensagem' }).waitFor();
        state = { ...state, visualizador: true, url: `/previa/${projectId}` };
        await page.goto(`http://127.0.0.1:5173/previa/${projectId}`);
        await page.getByRole('button', { name: 'Celular' }).waitFor();
        assert.equal(await page.getByRole('button', { name: 'Celular' }).getAttribute('aria-pressed'), 'true');
        await page.waitForTimeout(250);
        assert.equal(frameSizes[0], 'celular', 'a nova aba deve iniciar com viewport móvel');
        const fullPage = await page.evaluate(() => ({ width: document.documentElement.scrollWidth, viewportWidth: innerWidth,
          previewHeight: document.querySelector('.previa-remota')?.getBoundingClientRect().height }));
        assert.ok(fullPage.width <= fullPage.viewportWidth && fullPage.previewHeight > 700,
          `nova aba móvel deve caber na tela: ${JSON.stringify(fullPage)}`);
      }
      assert.deepEqual(errors, [], `erros da interface: ${errors.join('; ')}`);
      console.log(`ok: prévia histórica e layout ${mobile ? 'móvel' : 'desktop'}`);
      await context.close();
    }
  } finally { await browser.close(); }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
