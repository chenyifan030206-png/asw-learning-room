import json
import base64
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True)
    page=browser.new_page(viewport={"width":1280,"height":900},accept_downloads=True)
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto((root/"project-lab/index.html").as_uri())
    page.wait_for_selector("#section-L01 h2")
    assert page.locator("#learn").is_visible()
    assert page.locator(".lesson-nav button").count()==8
    assert page.locator("#lessonBody article").count()==8
    assert not page.locator("[data-tab=work]").is_visible()
    page.fill("#lesson-note-L01","为什么需要接口？")
    page.fill("#classQuestion","课堂问题")
    page.fill("#classSuggestion","课堂建议")
    page.locator('[data-scope="L01:p0"]').evaluate("""e=>{const r=document.createRange();r.setStart(e.firstChild,0);r.setEnd(e.firstChild,12);getSelection().removeAllRanges();getSelection().addRange(r);document.dispatchEvent(new Event('selectionchange'));}""")
    page.wait_for_function("!document.getElementById('addMark').disabled")
    page.select_option("#markColor","blue")
    page.fill("#markComment","我的正文批注")
    page.click("#addMark")
    assert page.locator("#lessonBody mark").count()==1
    page.reload()
    assert page.input_value("#lesson-note-L01")=="为什么需要接口？"
    assert page.input_value("#classQuestion")=="课堂问题"
    assert page.locator("#lessonBody mark").count()==1
    assert "我的正文批注" in page.locator("#classMarks").inner_text()
    page.locator("#section-L01 input[type=range]").evaluate("(e)=>{e.value=4;e.dispatchEvent(new Event('input'))}")
    assert "30 m" in page.locator("#section-L01 .demo").inner_text()
    page.locator("#section-L05 select").select_option("2")
    assert "撤销" in page.locator("#section-L05 .demo").inner_text()
    page.locator("#section-L06 .demo button").first.click()
    assert "2/6" in page.locator("#section-L06 .demo").inner_text()
    page.locator(".optional-nav summary").click()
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
    assert content["readLessons"]==[]
    assert content["classText"]["suggestion"]=="课堂建议"
    assert len(content["classMarks"])==1
    # 新备份可恢复，输入只走textContent/value，不执行HTML。
    page.on("dialog",lambda dialog:dialog.accept())
    # 模拟旧版备份：没有新讲解字段，旧草案与个人记录仍能恢复。
    for k in ("lessonIndex","readLessons","lessonNotes","classMarks","classText"): content.pop(k)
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
    assert page.locator("h1").inner_text().startswith("D20")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert not errors,errors
    # 用独立浏览器环境模拟GitHub API，不读取真实私人记录或令牌。
    context=browser.new_context()
    cloudpage=context.new_page()
    cloudpage.on("pageerror",lambda e:errors.append(str(e)))
    remote={"schema":1,"kind":"mini-adas-d20","devices":{}}
    calls=[]
    reject=[False]
    def fake(route):
        global remote
        req=route.request
        calls.append((req.method,req.url))
        headers={"access-control-allow-origin":"*","access-control-allow-headers":"*","access-control-allow-methods":"GET, PUT, OPTIONS"}
        if req.method=="OPTIONS":
            route.fulfill(status=204,headers=headers)
        elif req.url.endswith("/asw-learning-records"):
            route.fulfill(json={"private":True,"name":"asw-learning-records","owner":{"login":"chenyifan030206-png"}},headers=headers)
        elif req.url.endswith("/contents/project-lab-d20.json"):
            if req.method=="GET":
                route.fulfill(json={"sha":"mock-sha","content":base64.b64encode(json.dumps(remote).encode()).decode()},headers=headers)
            elif reject[0]:
                reject[0]=False
                route.fulfill(status=409,json={},headers=headers)
            else:
                remote=json.loads(base64.b64decode(req.post_data_json["content"]))
                route.fulfill(json={"ok":True},headers=headers)
        else:
            route.fulfill(status=403,json={},headers=headers)
    context.route("https://api.github.com/**",fake)
    cloudpage.goto((root/"project-lab/index.html").as_uri())
    cloudpage.evaluate("localStorage.setItem('asw-cloud:'+new URL('../',location.href).pathname+':token','mock-private-token')")
    cloudpage.click("#labCloudReuse")
    cloudpage.wait_for_function("document.getElementById('labCloudStatus').textContent.includes('云同步成功')")
    cloudpage.fill("#classQuestion","自动上传的疑问")
    cloudpage.wait_for_function("document.getElementById('labCloudStatus').textContent.includes('云同步成功')")
    # 防抖同步：等待实际PUT，而非只检查状态文字。
    for _ in range(30):
        if any(v.get("classText/question",{}).get("v")=="自动上传的疑问" for v in remote["devices"].values()): break
        cloudpage.wait_for_timeout(250)
    assert any(v.get("classText/question",{}).get("v")=="自动上传的疑问" for v in remote["devices"].values())
    remote["devices"]["other-device"]={"classText/suggestion":{"t":9999999999999,"v":"另一设备建议"}}
    reject[0]=True
    cloudpage.fill("#classNotes","本机新增笔记")
    cloudpage.click("#labCloudNow")
    for _ in range(30):
        if cloudpage.input_value("#classSuggestion")=="另一设备建议": break
        cloudpage.wait_for_timeout(250)
    assert cloudpage.input_value("#classSuggestion")=="另一设备建议"
    assert cloudpage.input_value("#classNotes")=="本机新增笔记"
    assert not any(url.endswith("/records.json") for _,url in calls)
    assert not errors,errors
    browser.close()
print("D20 actual Chromium interaction tests passed")
