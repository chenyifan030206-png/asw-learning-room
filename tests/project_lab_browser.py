import json
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True)
    page=browser.new_page(viewport={"width":1280,"height":900},accept_downloads=True)
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto((root/"project-lab/index.html").as_uri())
    page.wait_for_selector("#lessonBody h2")
    assert page.locator("#learn").is_visible()
    assert page.locator(".lesson-nav button").count()==8
    page.fill("#lesson-note","为什么需要接口？")
    page.click("#nextLesson")
    assert page.locator("#readCount").inner_text()=="1/8"
    page.reload()
    assert "需求" in page.locator("#lessonBody h2").inner_text()
    page.click("#prevLesson")
    assert page.input_value("#lesson-note")=="为什么需要接口？"
    page.locator("[data-tab=work]").click()
    page.wait_for_selector("#draft-problem")
    assert page.locator("#fields .worked").count()==8
    page.fill("#draft-problem","我的独立设计")
    assert page.locator("#draftCount").inner_text()=="1/8"
    page.reload()
    assert page.input_value("#draft-problem")=="我的独立设计"
    page.locator("[data-tab=docs]").click()
    page.select_option("#fileSelect","reference")
    assert page.locator("#referenceLock").is_visible()
    page.click("#reveal")
    page.fill("#personalFile","个人文档")
    page.locator("#personalFile").evaluate("(e)=>{e.focus();e.setSelectionRange(0,2)}")
    page.fill("#annotationText","我的批注")
    page.click("#saveAnnotation")
    assert "我的批注" in page.locator("#annotations").inner_text()
    page.reload()
    page.select_option("#fileSelect","reference")
    assert page.input_value("#personalFile")=="个人文档"
    assert "我的批注" in page.locator("#annotations").inner_text()
    page.locator("[data-tab=lab]").click()
    data=page.evaluate("window.ACC_DATA")
    for c in data["cases"]:
        page.locator(f'input[name="{c[0]}"][value="{c[3]}"]').check()
    for q in data["quiz"]:
        page.locator(f'input[name="{q[0]}"][value="{q[3]}"]').check()
    page.click("#evaluate")
    assert page.locator("#quizCount").inner_text()=="14/14"
    assert page.locator("[data-feedback].correct:visible").count()==14
    page.locator('input[name="S01"][value="FOLLOW"]').check()
    page.click("#evaluate")
    assert page.locator("#quizCount").inner_text()=="13/14"
    page.locator("[data-tab=roadmap]").click()
    assert page.locator(".roadrow").count()==65
    page.fill("#search","D35")
    assert page.locator(".roadrow").count()==1
    page.locator("[data-tab=evidence]").click()
    page.fill("#terminal","真实版本待核对")
    page.select_option("#ownStatus","blocked")
    with page.expect_download() as d: page.click("#backup")
    content=json.loads(Path(d.value.path()).read_text())
    assert content["logs"]["terminal"]=="真实版本待核对"
    assert content["ownStatus"]=="blocked"
    assert content["drafts"]["problem"]=="我的独立设计"
    assert content["lessonNotes"]["L01"]=="为什么需要接口？"
    assert content["readLessons"]==["L01"]
    # 新备份可恢复，输入只走textContent/value，不执行HTML。
    page.on("dialog",lambda dialog:dialog.accept())
    # 模拟旧版备份：没有新讲解字段，旧草案与个人记录仍能恢复。
    for k in ("lessonIndex","readLessons","lessonNotes"): content.pop(k)
    content["drafts"]["problem"]="<script>bad</script>"
    page.locator("#restore").set_input_files({"name":"backup.json","mimeType":"application/json","buffer":json.dumps(content).encode()})
    page.locator("[data-tab=work]").click()
    page.wait_for_function("document.getElementById('draft-problem').value === '<script>bad</script>'")
    page.set_viewport_size({"width":390,"height":844})
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.locator("[data-tab=learn]").click()
    assert page.locator("#readCount").inner_text()=="0/8"
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.goto((root/"project-lab/guide.html").as_uri())
    assert page.locator("h1").inner_text().startswith("Mini-ADAS")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert not errors,errors
    browser.close()
print("D20 actual Chromium interaction tests passed")
