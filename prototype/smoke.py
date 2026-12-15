"""Run with python smoke.py https://your-demo-host using Playwright Chromium."""
import sys
from playwright.sync_api import expect, sync_playwright

url = sys.argv[1]
with sync_playwright() as playwright:
    browser = playwright.chromium.launch()
    page = browser.new_page(viewport={"width": 1440, "height": 1000})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(url)
    expect(page.locator("html")).to_have_attribute("dir", "rtl")
    expect(page.get_by_role("heading", name="הביקור מתחיל כאן.")).to_be_visible()
    if len(sys.argv) > 2:
        page.screenshot(path=sys.argv[2], full_page=True)
    page.get_by_role("button", name="כתף וגב", exact=True).click()
    page.get_by_role("button", name="המשך לאזורים").click()
    area_panel = page.locator("#panel")
    area_panel.get_by_role("button", name="לקבוע כראשי: גב").click()
    expect(page.locator("#summary").get_by_text("גב · ראשי", exact=True)).to_be_visible()
    page.get_by_role("button", name="מאחור", exact=True).click()
    page.locator(".map").get_by_role("button", name="כתף ימין", exact=True).click()
    expect(area_panel.get_by_role("button", name="כתף ימין", exact=True)).to_have_attribute("aria-pressed","true")
    area_panel.get_by_role("button", name="כתף ימין", exact=True).click()
    page.get_by_role("button", name="המשך לשאלות").click()
    expect(page.get_by_role("button", name="לבדיקת הסיכום")).to_be_disabled()
    for index, activity in enumerate(["כיפוף", "הרמת היד"]):
        section = area_panel.locator("section").nth(index)
        section.get_by_role("button", name="כאב", exact=True).click()
        section.get_by_role("button", name="במהלך השבוע האחרון", exact=True).click()
        section.get_by_role("button", name="כן" if index == 1 else "לא", exact=True).click()
        if index == 1:
            section.get_by_role("button", name="נפילה", exact=True).click()
        else:
            expect(section.get_by_role("heading", name="מה קרה?")).to_have_count(0)
        section.get_by_role("button", name=activity, exact=True).click()
    page.reload()
    expect(page.get_by_role("button", name="לבדיקת הסיכום")).to_be_enabled()
    page.get_by_role("button", name="לבדיקת הסיכום").click()
    expect(area_panel.get_by_text("סוג חבלה — נפילה", exact=True)).to_be_visible()
    page.get_by_role("button", name="אישור הסיכום").click()
    expect(page.get_by_role("heading", name="הסיכום אושר")).to_be_visible()
    page.get_by_role("button", name="להתחיל מחדש").click()
    expect(page.get_by_role("button", name="המשך לאזורים")).to_be_disabled()
    assert not errors, errors

    mobile = browser.new_page(viewport={"width": 375, "height": 812}, is_mobile=True, has_touch=True)
    mobile.goto(url)
    mobile.get_by_role("button", name="גב ללא חבלה", exact=True).tap()
    mobile.get_by_role("button", name="המשך לאזורים").tap()
    expect(mobile.locator("#summary").get_by_text("גב · ראשי", exact=True)).to_be_visible()
    assert mobile.locator("body").evaluate("(body) => body.scrollWidth <= innerWidth")
    print("Desktop and mobile smoke checks passed")
