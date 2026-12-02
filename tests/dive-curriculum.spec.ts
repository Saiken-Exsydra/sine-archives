import {test, expect} from './browser';
import {diveLessonIds} from '../src/apocachynthion/dive/curriculum';

for(const lang of ['en','pt-br']){
  test('John’s descent, notation and return paths in '+lang,async({page})=>{
    await page.setViewportSize({width:390,height:844});
    await page.emulateMedia({reducedMotion:'reduce'});
    const base='/?lang='+lang+'#/systems/redactory?section=dive&lesson=';
    await page.goto(base+'redactory');
    await expect(page.locator('.john-id').first()).toContainText('John');
    expect(await page.locator('.john-mark').evaluateAll(async images=>{await Promise.all(images.map(el=>(el as HTMLImageElement).decode()));return images.every(el=>(el as HTMLImageElement).naturalWidth>0)})).toBe(true);
    const note=page.getByRole('complementary',{name:lang==='en'?'Why start with a hammer?':'Por que começar com um martelo?'});
    await expect(note.locator('figcaption')).toContainText(lang==='en'?'span the gap':'vencer o vão');
    await page.goto(base+'entering');
    for(const id of diveLessonIds){
      await page.goto(base+id);
      await expect(page.locator('[data-dive-lesson="'+id+'"] h3').first()).toBeFocused();
    }
    for(const oldId of ['instancing','reconfiguration']){
      await page.goto(base+oldId);
      await expect(page.locator('[data-dive-lesson="release"] h3')).toBeFocused();
      await expect(page.locator('[data-dive-lesson="'+oldId+'"]')).toHaveCount(0);
    }
    {
      const section=page.locator('[data-dive-lesson="routing"]');
      const beats=section.locator('.john-beat');
      const fig=section.locator('.john-instrument');
      for(const index of [await beats.count()-1,0,await beats.count()-1]){
        await beats.nth(index).evaluate(el=>el.scrollIntoView({block:'center'}));
        const visible=index===4;
        await expect(fig.locator('.dive-hammer-tool')).toHaveAttribute('data-shown',String(visible));
      }
    }
    await page.goto(base+'depth-reach');
    const chart=page.locator('[data-dive-lesson="depth-reach"]');
    const native=chart.locator('.atlas-native img');
    const coords=await native.boundingBox();
    const explanation=await chart.locator('.atlas-reading').innerText();
    const anchorLine=chart.locator('.atlas-lines path').first();
    await expect(anchorLine).toHaveAttribute('d','M17 45V137');
    await chart.getByRole('radio').nth(1).check();
    await expect(chart.locator('[aria-live]')).toContainText('Shallow');
    await expect(chart.locator('.atlas-lines path').last()).toHaveAttribute('d','M17 45H84');
    await chart.getByRole('radio').last().check();
    expect((await native.boundingBox())?.x).toBe(coords?.x);
    await expect(chart.locator('[aria-live]')).toContainText('Deep');
    await chart.getByRole('radio').first().check();
    await expect(chart.locator('[aria-live]')).toContainText('Deep');
    await expect(chart.locator('.atlas-lines path').last()).toHaveAttribute('d','M17 115H51');
    await expect(anchorLine).toHaveAttribute('d','M17 115V137');
    expect(await chart.locator('.atlas-reading').innerText()).toBe(explanation);
    await page.goto(base+'release');
    const release=page.locator('.dive-release-instrument');
    await release.getByRole('button').press('Enter');await release.getByRole('button').press('Enter');
    await expect(release.locator('.dive-nail[data-struck=true]')).toHaveCount(2);
    await expect(release.locator('.dive-hammer-tool[data-shown=true]')).toHaveCount(1);
    await release.getByRole('button').press('Enter');
    await expect(release.locator('.dive-hammer-tool[data-shown=true]')).toHaveCount(2);
    await page.goBack();await expect(chart.locator('h3')).toBeFocused();
  });
}

test('the hammer comparison loops automatically and can pause at release', async ({page})=>{
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto('/#/systems/redactory?section=dive&lesson=release');
  const scene=page.locator('.dive-release-instrument');
  await scene.scrollIntoViewIfNeeded();
  await expect(scene).toHaveAttribute('data-phase','1');
  await expect(scene).toHaveAttribute('data-phase','2');
  await scene.getByRole('button',{name:'Pause animation'}).click();
  await expect(scene.locator('.dive-hammer-tool[data-shown=true]')).toHaveCount(1);
  await page.clock.install();
  await page.clock.fastForward(8000);
  await expect(scene).toHaveAttribute('data-phase','2');
  await scene.getByRole('button',{name:'Resume animation'}).click();
  await page.clock.runFor(3700);
  await expect(scene).toHaveAttribute('data-phase','0');
  await page.clock.runFor(2300);
  await expect(scene).toHaveAttribute('data-phase','1');
});
