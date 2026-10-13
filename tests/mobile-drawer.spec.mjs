// Regression tests for the mobile navigation drawer (src/components/Navbar.astro).
// They drive real browser events: clicks, keys, viewport and media changes.
import { test, expect } from '@playwright/test';

const MOBILE = { width: 390, height: 844 };
const DESKTOP = { width: 1024, height: 800 };

const isOpen = (page) => page.evaluate(() => document.getElementById('mobileMenu').open);
const activeId = (page) => page.evaluate(() => document.activeElement?.id || document.activeElement?.tagName);
const expectClosedCleanly = async (page) => {
  await expect.poll(() => isOpen(page), { timeout: 1500 }).toBe(false);
  const state = await page.evaluate(() => ({
    locked: document.documentElement.classList.contains('menu-open'),
    classes: document.getElementById('mobileMenu').className,
    expanded: document.getElementById('navToggle').getAttribute('aria-expanded'),
  }));
  expect(state).toEqual({ locked: false, classes: 'mobile-menu', expanded: 'false' });
};

async function openDrawer(page) {
  await page.click('#navToggle');
  await expect.poll(() => isOpen(page)).toBe(true);
}

// A point on the dimmed backdrop, left of the panel.
async function backdropPoint(page) {
  const box = await page.locator('#mobileMenu').boundingBox();
  return { x: Math.max(4, box.x / 2), y: box.y + box.height / 2 };
}

test.describe('mobile drawer', () => {
  test.use({ viewport: MOBILE });

  test.beforeEach(async ({ page }) => {
    await page.goto('/blog');
  });

  test('is a named modal dialog with the close button focused and the current page marked', async ({ page }) => {
    await openDrawer(page);
    await expect(page.getByRole('dialog', { name: 'Menu' })).toBeVisible();
    expect(await activeId(page)).toBe('navClose');
    await expect(page.locator('#mobileMenu a[aria-current="page"]')).toHaveText('Blog');
    expect(await page.evaluate(() => document.getElementById('mobileMenu').matches(':modal'))).toBe(true);
    // The page behind is inert: focusing it does nothing.
    const brandFocusable = await page.evaluate(() => {
      const brand = document.querySelector('.nav-brand');
      brand.focus();
      return document.activeElement === brand;
    });
    expect(brandFocusable).toBe(false);
  });

  test('keyboard focus stays inside the drawer', async ({ page }) => {
    await openDrawer(page);
    for (let i = 0; i < 14; i++) {
      await page.keyboard.press('Tab');
      const where = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el || el === document.body) return 'outside-document';
        return document.getElementById('mobileMenu').contains(el) ? 'inside' : `page:${el.outerHTML.slice(0, 60)}`;
      });
      expect(where).not.toMatch(/^page:/);
    }
  });

  for (const [name, dismiss] of [
    ['close button', (page) => page.click('#navClose')],
    ['Escape', (page) => page.keyboard.press('Escape')],
    ['backdrop', async (page) => { const p = await backdropPoint(page); await page.mouse.click(p.x, p.y); }],
  ]) {
    test(`${name} closes it and returns focus to the menu button`, async ({ page }) => {
      await openDrawer(page);
      await dismiss(page);
      await expectClosedCleanly(page);
      expect(await activeId(page)).toBe('navToggle');
    });
  }

  test('clicks and drags inside the panel do not close it', async ({ page }) => {
    await openDrawer(page);
    const links = await page.locator('.drawer-links').boundingBox();
    // Empty space below the last link, still inside the panel.
    await page.mouse.click(links.x + links.width - 4, links.y + links.height + 40);
    expect(await isOpen(page)).toBe(true);
    // A text-selection drag that starts in the panel and ends on the backdrop.
    const name = await page.locator('.drawer-who span').boundingBox();
    const p = await backdropPoint(page);
    await page.mouse.move(name.x + 4, name.y + 4);
    await page.mouse.down();
    await page.mouse.move(p.x, p.y, { steps: 5 });
    await page.mouse.up();
    expect(await isOpen(page)).toBe(true);
  });

  test('closing completes when the exit animation is canceled', async ({ page }) => {
    await openDrawer(page);
    await page.waitForTimeout(350); // let the entrance finish
    // Cancel both the panel and the backdrop exit, so nothing ends normally.
    await page.addStyleTag({ content: '.mobile-menu.closing,.mobile-menu.closing::backdrop{animation:none!important}' });
    await page.click('#navClose');
    await expectClosedCleanly(page);
    expect(await activeId(page)).toBe('navToggle');
  });

  test('closing completes when animations never run', async ({ page }) => {
    await page.addStyleTag({ content: '*,*::backdrop{animation:none!important}' });
    await openDrawer(page);
    await page.keyboard.press('Escape');
    await expectClosedCleanly(page);
  });

  test('closing during the entrance animation completes', async ({ page }) => {
    await page.click('#navToggle');
    // Starting the exit cancels the entrance. That cancel must not end the
    // close early: the drawer is still sliding out right after the click.
    const stillOpen = await page.evaluate(async () => {
      document.getElementById('navClose').click();
      await new Promise(r => setTimeout(r, 50));
      return document.getElementById('mobileMenu').open;
    });
    expect(stillOpen).toBe(true);
    await expectClosedCleanly(page);
  });

  test('only the panel exit animation completes a close', async ({ page }) => {
    await openDrawer(page);
    await page.waitForTimeout(350);
    const stillOpen = await page.evaluate(async () => {
      const menu = document.getElementById('mobileMenu');
      document.getElementById('navClose').click();
      // Backdrop and entrance animation events, and one bubbling from a child.
      menu.dispatchEvent(new AnimationEvent('animationend', { animationName: 'scrim-out', pseudoElement: '::backdrop' }));
      menu.dispatchEvent(new AnimationEvent('animationend', { animationName: 'drawer-in' }));
      menu.dispatchEvent(new AnimationEvent('animationcancel', { animationName: 'drawer-in' }));
      menu.querySelector('.drawer').dispatchEvent(new AnimationEvent('animationend', { animationName: 'drawer-out', bubbles: true }));
      return menu.open && menu.classList.contains('closing');
    });
    expect(stillOpen).toBe(true);
    await expectClosedCleanly(page);
  });

  test('reduced motion enabled before opening closes immediately', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openDrawer(page);
    const openAfterClick = await page.evaluate(() => {
      document.getElementById('navClose').click();
      return document.getElementById('mobileMenu').open;
    });
    expect(openAfterClick).toBe(false);
    await expectClosedCleanly(page);
  });

  test('reduced motion enabled during closing finishes the close', async ({ page }) => {
    await openDrawer(page);
    await page.waitForTimeout(350);
    await page.click('#navClose');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expectClosedCleanly(page);
    expect(await activeId(page)).toBe('navToggle');
  });

  test('an interrupted close cannot close the drawer after it is reopened', async ({ page }) => {
    await openDrawer(page);
    await page.waitForTimeout(350);
    await page.click('#navClose');            // exit animation starts
    await page.setViewportSize(DESKTOP);      // cross the breakpoint mid-exit
    await expectClosedCleanly(page);
    await page.setViewportSize(MOBILE);
    await openDrawer(page);
    await page.waitForTimeout(800);           // entrance animation and any stale timer
    expect(await isOpen(page)).toBe(true);
  });

  test('crossing to desktop dismisses it and focuses the desktop nav', async ({ page }) => {
    await openDrawer(page);
    await page.setViewportSize(DESKTOP);
    await expectClosedCleanly(page);
    const focused = await page.evaluate(() => {
      const el = document.activeElement;
      return { inDesktopNav: !!el?.closest('.nav-links, .nav-brand'), visible: !!el && el.getClientRects().length > 0, text: el?.textContent?.trim() };
    });
    expect(focused).toMatchObject({ inDesktopNav: true, visible: true, text: 'Blog' });
  });

  test('does not open in desktop mode', async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.evaluate(() => document.getElementById('navToggle').click());
    expect(await isOpen(page)).toBe(false);
    expect(await page.evaluate(() => document.documentElement.classList.contains('menu-open'))).toBe(false);
  });

  test('Resume link hands focus to the Resume dialog, then back to the menu button', async ({ page }) => {
    await openDrawer(page);
    await page.click('#mobileMenu [data-resume-link]');
    await expect.poll(() => page.evaluate(() => document.getElementById('resumeDialog').open)).toBe(true);
    await expectClosedCleanly(page);
    await page.waitForTimeout(100); // any late close-event work
    expect(await activeId(page)).toBe('resumeKey');
    await page.keyboard.press('Escape');
    await expect.poll(() => page.evaluate(() => document.getElementById('resumeDialog').open)).toBe(false);
    await expect.poll(() => activeId(page)).toBe('navToggle');
  });

  test('locks page scrolling while open', async ({ page }) => {
    await openDrawer(page);
    const before = await page.evaluate(() => window.scrollY);
    const p = await backdropPoint(page);
    await page.mouse.move(p.x, p.y);
    await page.mouse.wheel(0, 600);
    await page.waitForTimeout(200);
    expect(await page.evaluate(() => window.scrollY)).toBe(before);
  });
});

test.describe('mobile drawer: same-page links', () => {
  test.use({ viewport: MOBILE });

  test('following an in-page link does not pull focus back to the menu button', async ({ page }) => {
    await page.goto('/');
    await openDrawer(page);
    await page.click('#mobileMenu a[href="/#experience"]');
    await expectClosedCleanly(page);
    await page.waitForTimeout(150);
    expect(await activeId(page)).not.toBe('navToggle');
    expect(new URL(page.url()).hash).toBe('#experience');
  });
});

test.describe('mobile drawer: small and rotated screens', () => {
  for (const [label, viewport] of [
    ['landscape phone', { width: 844, height: 390 }],
    ['portrait phone at 200% text zoom', { width: 195, height: 422 }],
  ]) {
    test(`${label}: footer controls are reachable and nothing overflows sideways`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto('/blog');
      if (!(await page.locator('#navToggle').isVisible())) test.skip(true, 'desktop nav at this width');
      await openDrawer(page);
      const m = await page.evaluate(() => {
        const d = document.getElementById('mobileMenu');
        d.scrollTop = d.scrollHeight;
        const r = document.querySelector('.drawer-social').getBoundingClientRect();
        return { overflowX: d.scrollWidth - d.clientWidth, bottom: r.bottom, vh: window.innerHeight };
      });
      expect(m.overflowX).toBeLessThanOrEqual(0);
      expect(m.bottom).toBeLessThanOrEqual(m.vh);
      await page.locator('#mobileMenu [data-resume-link]').click({ trial: true });
    });
  }
});

// Fractional CSS-pixel widths happen with browser zoom and some devices. An
// iframe gives the page an exact fractional viewport.
test.describe('mobile drawer: breakpoint at fractional widths', () => {
  test.use({ viewport: { width: 1200, height: 900 } });

  async function framed(page, width) {
    await page.goto('/robots.txt');
    await page.evaluate((w) => {
      document.documentElement.innerHTML = `<body style="margin:0"><iframe id="f" src="/blog" style="border:0;width:${w}px;height:800px"></iframe></body>`;
    }, width);
    const frame = page.frameLocator('#f');
    await frame.locator('body').waitFor();
    const handle = await page.$('#f');
    const f = await handle.contentFrame();
    await f.waitForLoadState('load');
    return f;
  }

  test('860px is mobile, 860.5px is desktop, and resizing across dismisses', async ({ page }) => {
    const f = await framed(page, 860);
    expect(await f.evaluate(() => innerWidth)).toBe(860);
    await f.click('#navToggle');
    await expect.poll(() => f.evaluate(() => document.getElementById('mobileMenu').open)).toBe(true);

    await page.evaluate(() => { document.getElementById('f').style.width = '860.5px'; });
    await expect.poll(() => f.evaluate(() => document.getElementById('mobileMenu').open), { timeout: 1500 }).toBe(false);
    const s = await f.evaluate(() => ({
      toggleVisible: getComputedStyle(document.getElementById('navToggle')).display !== 'none',
      locked: document.documentElement.classList.contains('menu-open'),
    }));
    expect(s).toEqual({ toggleVisible: false, locked: false });

    // In desktop mode a programmatic click must not open it.
    await f.evaluate(() => document.getElementById('navToggle').click());
    expect(await f.evaluate(() => document.getElementById('mobileMenu').open)).toBe(false);
  });

  test('859.5px opens normally', async ({ page }) => {
    const f = await framed(page, 859.5);
    await f.click('#navToggle');
    await expect.poll(() => f.evaluate(() => document.getElementById('mobileMenu').open)).toBe(true);
    await f.click('#navClose');
    await expect.poll(() => f.evaluate(() => document.getElementById('mobileMenu').open), { timeout: 1500 }).toBe(false);
  });
});
