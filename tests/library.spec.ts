import { test, expect } from './browser';

test('collection cards keep their title color and open from the emblem side', async ({ page }) => {
  await page.goto('/?lang=en#/systems/redactory/library');
  const cards = page.locator('.lib-catalog-card');
  await expect(cards.locator('.lib-entry-mark')).toHaveCount(12);
  const card = cards.first();
  const link = card.getByRole('link');
  const title = await link.innerText();
  const ink = await link.evaluate(el => getComputedStyle(el).color);
  await link.hover();
  await expect(link).toHaveCSS('color', ink);
  await expect(link).toHaveCSS('text-decoration-line', 'none');
  const width = await card.evaluate(el => el.clientWidth);
  await card.click({ position: { x: width - 24, y: 48 } });
  await expect(page.locator('.lib-reader [data-academy-heading]')).toHaveText(title);
});

test('Library search and engraving retain their state across languages and history', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?lang=en#/systems/redactory/library');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: /The collection/ }).press('Enter');
  await expect(page.getByRole('heading', { name: 'The collection' })).toBeFocused();
  const search = page.getByRole('searchbox');
  const ink = page.locator('.plate-overlay > path').first();
  await expect(ink).toHaveCSS('stroke-dashoffset', '0px');
  await search.fill('unlisted-phrase');
  await expect(page.getByRole('status')).toHaveText('No publications match your search.');
  await expect(page.locator('.locale-selector')).toHaveCount(0);
  await expect(page.locator('.inscription-plate figcaption')).toHaveText('The Art of Redactory');
  await search.focus();
  await expect(search).toBeFocused();
  await expect(search).toHaveCSS('outline-style', 'none');
  const frame = await page.locator('.lib-search').evaluate(el => {
    const style = getComputedStyle(el, '::after');
    return { opacity: style.opacity, border: style.borderImageSource };
  });
  expect(frame.opacity).toBe('1');
  expect(frame.border).toContain('linear-gradient');
  await search.fill('');
  await expect(page.locator('.lib-catalog li')).toHaveCount(12);
  await expect(page.locator('.lib-provenance')).toContainText('express their authors’ views');
  await page.locator('.lib-topic-btn[data-topic="public-science"]').click();
  await expect(page.locator('.lib-catalog li')).toHaveCount(2);
  await page.locator('.lib-topic-btn[data-topic="clinical-academy"]').click();
  await expect(page.locator('.lib-catalog li')).toHaveCount(2);
  await page.locator('.lib-topic-btn[data-topic="law-forensics"]').click();
  await expect(page.locator('.lib-catalog li')).toHaveCount(2);
  await page.locator('.lib-topic-btn[data-topic="trade-press"]').click();
  await expect(page.locator('.lib-catalog li')).toHaveCount(2);
  await page.locator('.lib-topic-btn[data-topic="civic-empire"]').click();
  await expect(page.locator('.lib-catalog li')).toHaveCount(4);
  await page.locator('.lib-topic-btn[data-topic="all"]').click();
  await expect(page.locator('.lib-catalog li')).toHaveCount(12);
  await expect(page.locator('.redactory-wing-nav').getByRole('link', { name: 'The Dive' })).toBeVisible();
  await expect(page.locator('.redactory-wing-nav').getByRole('link', { name: 'The Point' })).toBeVisible();
  await expect(page.locator('.redactory-wing-nav').getByRole('link', { name: 'The Book' })).toBeVisible();
  await page.getByRole('link', { name: 'Back', exact: true }).press('Enter');
  await page.locator('.redactory-ledger [data-wing=dive]').press('Enter');
  await expect(page.getByRole('heading', { name: 'The Dive', exact: true })).toBeFocused();
  await page.goBack();
  await page.goBack();
  await expect(search).toBeVisible();
  await page.goForward();
  await page.goForward();
  await expect(page.getByRole('heading', { name: 'The Dive', exact: true })).toBeFocused();
});

test('the quill writes once per Library visit and rests through a language change', async ({ page }) => {
  await page.goto('/?lang=en#/systems/redactory/library');
  const ink = page.locator('.plate-overlay > path').first();
  const checkVisit = async () => {
    await expect.poll(() => ink.evaluate(el => {
      const offset = parseFloat(getComputedStyle(el).strokeDashoffset);
      return offset > 0 && offset < 1;
    })).toBe(true);
    await expect(ink).toHaveCSS('stroke-dashoffset', '0px');
  };
  await checkVisit();
  await expect(page.locator('.locale-selector')).toHaveCount(0);
  await page.goto('/?lang=pt-br#/systems/redactory/library');
  await checkVisit();
  await expect(ink).toHaveCSS('stroke-dashoffset', '0px');
  await page.getByRole('link', { name: 'Voltar', exact: true }).click();
  await page.getByRole('link', { name: 'Grande índice', exact: true }).click();
  await expect(ink).toHaveCount(0);
  await page.goBack();
  await page.goBack();
  await checkVisit();
  await page.getByRole('link', { name: 'Voltar', exact: true }).click();
  await page.locator('.redactory-ledger [data-wing=instruments]').click();
  const instruments = page.locator('[data-room=instruments][data-active=true]');
  await instruments.getByRole('link', { name: 'Voltar', exact: true }).click();
  await page.getByRole('link', { name: 'Biblioteca', exact: true }).click();
  await checkVisit();
});

test('the featured in-world article opens in both locales and retains its contents links', async ({ page }) => {
  for (const [locale, title, readLabel, ending] of [
    ['en', 'You Are Living on a Page', 'Read publication', "We're still discovering the language in which it's written."],
    ['pt-br', 'Você vive numa Página', 'Ler a publicação', 'Ainda estamos descobrindo em que língua ela foi escrita.'],
  ]) {
    await page.goto('/?lang=' + locale + '#/systems/redactory/library');
    const feature = page.locator('.lib-feature');
    await expect(feature.getByRole('heading', { name: title })).toBeVisible();
    await expect(feature.getByRole('link')).toHaveCount(1);
    await feature.getByRole('link', { name: readLabel }).press('Enter');
    await expect(page).toHaveURL(/library\/index-theorem$/);
    const reader = page.locator('.lib-reader');
    await expect(reader.getByRole('heading', { name: title, exact: true })).toBeVisible();
    await expect(reader.locator('.manuscript-body')).toContainText("Professor Cor'ven Hale");
    await expect(reader.locator('.manuscript-body')).toContainText(locale === 'en' ? '17 Marten 1568 IC' : '17 de Marten de 1568 CI');
    await expect(reader.locator('p').last()).toContainText(ending);
    await expect(reader.locator('nav a')).toHaveCount(5);
    await reader.locator('nav a').nth(3).click();
    await expect(reader.locator('h3').nth(3)).toBeFocused();
    await expect(page.locator('.locale-selector')).toHaveCount(0);
    await expect(reader.locator('h3').nth(3)).toContainText(locale === 'en'
      ? 'Why everyone sounds like a librarian'
      : 'Por que todo mundo fala como se trabalhasse numa biblioteca');
    const home = page.locator('#reading').getByRole('link', {
      name: locale === 'en' ? 'The Library' : 'A Biblioteca', exact: true,
    });
    await home.locator('img').click();
    await expect(page).toHaveURL(/library$/);
    await expect(home).toHaveAttribute('aria-current', 'page');
  }
});

test('all approved 1568 IC periodicals are searchable, readable, and support threaded correspondence', async ({ page }) => {
  test.setTimeout(90_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const entries = [
    ['A Correction Concerning the Hammer', 'Uma correção sobre o martelo', 'a-correction-concerning-the-hammer', 'Odile Fenn'],
    ['Which Way Was Up?', 'Pra que lado era pra cima?', 'which-way-was-up', 'Ilyen Marr'],
    ['The Fifth-Class Nib Who Had to Start Again', 'A Nib de quinta classe que precisou recomeçar', 'the-fifth-class-nib-who-had-to-start-again', 'Teren Oss'],
    ['The Space Beneath the Signature', 'O espaço abaixo da assinatura', 'the-space-beneath-the-signature', 'Sera Dain'],
    ['What the Crystal Saw', 'O que o cristal viu', 'what-the-crystal-saw', 'Neral Vos'],
    ['An Eight in the Morning Edition', 'Um oito na edição da manhã', 'an-eight-in-the-morning-edition', 'Dema Rill'],
    ['Ninety-Eight Percent of What?', 'Noventa e oito por cento de quê?', 'ninety-eight-percent-of-what', 'Elian Sorn'],
    ['The Street Above My Window', 'A rua acima da minha janela', 'the-street-above-my-window', 'Mera Sov'],
    ['The Bell Rang. Who Paid for the Bread?', 'O sino tocou. Quem pagou pelo pão?', 'the-bell-rang-who-paid-for-the-bread', 'Oren Vel'],
    ['How Many People Fit in a Church?', 'Quantas pessoas cabem numa igreja?', 'how-many-people-fit-in-a-church', 'Iven Tal'],
    ['The War in a Column of Return Dates', 'A guerra na coluna das datas de devolução', 'the-war-in-a-column-of-return-dates', 'Essan Dorr'],
  ];
  for (const locale of ['en', 'pt-br']) {
    await page.goto('/?lang=' + locale + '#/systems/redactory/library');
    const catalog = page.locator('.lib-catalog');
    const search = catalog.getByRole('searchbox');
    await expect(catalog.locator('li')).toHaveCount(12);
    for (const [english, portuguese, id, author] of entries) {
      const title = locale === 'en' ? english : portuguese;
      await search.fill(author);
      const link = catalog.getByRole('link', { name: title, exact: true });
      await expect(link).toHaveAttribute('href', '#/systems/redactory/library/' + id);
      await link.click();
      const reader = page.locator('.lib-reader');
      await expect(reader.getByRole('heading', { name: title, exact: true })).toBeVisible();
      await expect(reader.locator('.manuscript-body')).toContainText(author);
      await expect(reader.locator('.manuscript-body')).toContainText(locale === 'en' ? '1568 IC' : '1568 CI');
      await expect(reader.locator('.manuscript-body h1')).toHaveCount(0);
      await expect(reader.getByRole('navigation').locator('a').first()).toBeVisible();
      await page.goBack();
    }
  }

  // Threaded Correspondence: You Are Living on a Page -> A Correction Concerning the Hammer
  await page.goto('/?lang=en#/systems/redactory/library/index-theorem');
  const thread = page.locator('.manuscript-thread');
  await expect(thread).toContainText('Subsequent Correspondence');
  await thread.getByRole('link', { name: /A Correction Concerning the Hammer/ }).click();
  await expect(page).toHaveURL(/library\/a-correction-concerning-the-hammer$/);
  await expect(page.getByRole('heading', { name: 'A Correction Concerning the Hammer', exact: true })).toBeVisible();
  await expect(page.locator('.manuscript-thread')).toContainText('Original Feature in Correspondence');
});

test('Portuguese search, article bookmarks and correspondence use the same editions', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const library = '/?lang=pt-br#/systems/redactory/library';
  await page.goto(library);
  await page.getByRole('button', { name: /CIÊNCIA E SOCIEDADE/ }).click();
  await page.getByRole('searchbox', { name: 'Pesquisar publicações' }).fill('correcao');
  await expect(page.locator('.lib-catalog li')).toHaveCount(1);
  await expect(page.locator('.lib-catalog li')).toContainText('Uma correção sobre o martelo');
  await page.goto(library + '/index-theorem?heading=iv-why-everyone-sounds-like-a-librarian');
  await expect(page.locator('.manuscript-body h3').nth(3)).toBeFocused();
  const thread = page.locator('.manuscript-thread');
  await expect(thread).toContainText('Cartas em resposta à reportagem');
  await thread.getByRole('link', { name: /Uma correção sobre o martelo/ }).click();
  await expect(page).toHaveURL(/library\/a-correction-concerning-the-hammer$/);
  await expect(thread).toContainText('Reportagem que deu origem à carta');
  await expect(thread).toContainText('Você vive numa Página');
});

test('phone reader opens contents by keyboard and restores the linked section on reload', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?lang=pt-br#/systems/redactory/library/index-theorem');
  const contents = page.getByRole('navigation', { name: 'Sumário' });
  const toggle = contents.getByRole('button');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.press('Enter');
  await contents.getByRole('link').nth(2).press('Enter');
  const heading = page.locator('.manuscript-body h3').nth(2);
  await expect(heading).toBeFocused();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(contents.locator('[aria-current="location"]')).toHaveText(await heading.innerText());
  await page.reload();
  await expect(heading).toBeFocused();
  await expect(heading).toBeInViewport();
});

test('library entry slides up from below and down on close', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/?lang=en#/systems/redactory/library');
  const incoming = page.locator('[data-room="library"][data-active="true"]');
  const outgoing = page.locator('[data-room="library"][data-active="false"]');
  const offset = (element: Element) => new DOMMatrix(getComputedStyle(element).transform).m42;
  const checkSlide = async (direction: number) => {
    await expect.poll(async () => {
      const [enter, exit] = await Promise.all([
        incoming.evaluateAll(elements => elements[0]?.getBoundingClientRect().top ?? 0),
        outgoing.evaluateAll(elements => elements[0]?.getBoundingClientRect().top ?? 0),
      ]);
      return enter * direction > 0 && exit * direction < 0;
    }, { intervals: [16, 32, 50] }).toBe(true);
    await expect(outgoing).toHaveCount(0);
    await expect.poll(() => incoming.evaluate(offset)).toBe(0);
  };

  await incoming.getByRole('link', { name: 'Read publication' }).press('Enter');
  await checkSlide(1);
  await expect(incoming.getByRole('heading', { name: 'You Are Living on a Page' })).toBeFocused();
  await page.goBack();
  await checkSlide(-1);
  await page.goForward();
  await checkSlide(1);
  const home = incoming.getByRole('link', { name: 'The Library', exact: true });
  await home.focus();
  await expect(home).toHaveCSS('outline-style', 'solid');
  await home.press('Enter');
  await checkSlide(-1);
  await expect(incoming.getByRole('heading', { name: 'The Library' })).toBeFocused();

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await incoming.getByRole('link', { name: 'Read publication' }).press('Enter');
  await expect(incoming.getByRole('heading', { name: 'You Are Living on a Page' })).toBeFocused();
  await expect(outgoing).toHaveCount(0);
  await expect.poll(() => incoming.evaluate(offset)).toBe(0);
});

test('library and reader adapt dynamically across desktop, widescreen, ultrawide, and phone viewports', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });

  const viewports = [
    [3440, 1440],
    [2560, 1080],
    [1920, 1080],
    [1440, 900],
    [1024, 768],
    [390, 844],
  ] as const;

  for (const [width, height] of viewports) {
    await page.setViewportSize({ width, height });
    await page.goto('/?lang=en#/systems/redactory/library');
    expect(await page.locator('.academy-room').evaluate(el => el.scrollWidth - el.clientWidth)).toBe(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);

    const cardCols = await page.locator('.lib-catalog ul').evaluate(
      el => getComputedStyle(el).gridTemplateColumns.split(' ').filter(Boolean).length,
    );
    if (width >= 1850) expect(cardCols).toBe(3);
    else if (width >= 1100) expect(cardCols).toBe(2);
    else expect(cardCols).toBe(1);

    await page.goto('/?lang=en#/systems/redactory/library/index-theorem');
    await expect(page.locator('.lib-reader')).toBeVisible();
    expect(await page.locator('.academy-room').evaluate(el => el.scrollWidth - el.clientWidth)).toBe(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);

    if (width === 3440 || width === 2560) {
      const readerBox = (await page.locator('.lib-reader').boundingBox())!;
      const mastBox = (await page.locator('.lib-mast').boundingBox())!;
      expect(Math.abs(readerBox.width - mastBox.width)).toBeLessThanOrEqual(2);
      expect(readerBox.width).toBeGreaterThan(width === 3440 ? 2100 : 1900);

      const railBox = (await page.locator('.manuscript-rail').boundingBox())!;
      const sheetBox = (await page.locator('.manuscript-sheet').boundingBox())!;
      const marginaliaBox = (await page.locator('.manuscript-marginalia').boundingBox())!;
      expect(railBox.x + railBox.width).toBeLessThan(sheetBox.x);
      expect(sheetBox.x + sheetBox.width).toBeLessThan(marginaliaBox.x);
    }

    if (width === 1440) {
      const railBox = (await page.locator('.manuscript-rail').boundingBox())!;
      const sheetBox = (await page.locator('.manuscript-sheet').boundingBox())!;
      const marginaliaBox = (await page.locator('.manuscript-marginalia').boundingBox())!;
      expect(railBox.x + railBox.width).toBeLessThan(sheetBox.x);
      expect(marginaliaBox.y).toBeGreaterThan(sheetBox.y);
    }
  }
});
