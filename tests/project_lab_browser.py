import json
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True)
    page=browser.new_page(viewport={"width":1440,"height":900},accept_downloads=True)
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto((root/"project-lab/index.html").as_uri())
    page.wait_for_selector("#chapter-L01")
    assert page.locator("[data-scope]").count()==8
    page.fill("#studyNotes","我的问题")
    page.fill("#studyFeedback","希望详细解释")
    page.locator("#chapter-L01 [data-scope] p").first.evaluate("""e=>{let r=document.createRange();r.setStart(e.firstChild,0);r.setEnd(e.firstChild,8);let s=getSelection();s.removeAllRanges();s.addRange(r);e.dispatchEvent(new MouseEvent('mouseup',{bubbles:true}));}""")
    assert page.locator("#markPopup").is_visible()
    page.select_option("#markColor","yellow")
    page.fill("#markComment","为什么？")
    page.click("#markClose")
    assert "为什么？" in page.locator("#marksList").inner_text()
    page.reload()
    assert page.input_value("#studyNotes")=="我的问题"
    assert "为什么？" in page.locator("#marksList").inner_text()
    # 私人API仅模拟：不使用真实令牌、不写私人仓库。
    remote={"file":None,"writes":0}
    import base64
    def api(route):
        req=route.request
        if req.url.endswith("/asw-learning-records"):
            route.fulfill(json={"private":True,"owner":{"login":"chenyifan030206-png"}})
        elif req.url.endswith("/contents/project-lab-d20.json"):
            if req.method=="GET":
                route.fulfill(status=404 if remote["file"] is None else 200,json=remote["file"] or {})
            else:
                body=req.post_data_json
                remote["file"]={"sha":"mocksha","content":body["content"]}
                remote["writes"]+=1
                route.fulfill(json={"content":{"sha":"mocksha"}})
        else:
            route.abort()
    page.route("https://api.github.com/**",api)
    page.fill("#syncToken","mock-test-token")
    page.click("#syncConnect")
    page.wait_for_function("document.getElementById('syncStatus').textContent.includes('云同步成功')")
    page.fill("#studyNotes","自动上传问题")
    page.wait_for_function("document.getElementById('syncStatus').textContent.includes('云同步成功')")
    package=json.loads(base64.b64decode(remote["file"]["content"]))
    assert package["fields"]["studyNotes"]["value"]=="自动上传问题"
    assert package["marks"][0]["comment"]=="为什么？"
    assert remote["writes"]>=2
    page.click("#syncDisconnect")
    with page.expect_download() as d: page.click("#backup")
    backup=json.loads(Path(d.value.path()).read_text())
    assert backup["studyNotes"]=="自动上传问题"
    assert "mock-test-token" not in json.dumps(backup)
    # 原有练习入口仍保留。
    page.locator(".archive summary").click()
    page.locator("[data-tab=work]").click()
    page.fill("#draft-problem","旧草案")
    page.reload()
    assert page.input_value("#draft-problem")=="旧草案"
    page.locator("[data-tab=learn]").click()
    page.set_viewport_size({"width":390,"height":844})
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.goto((root/"project-lab/guide.html").as_uri())
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert not errors,errors
    browser.close()
print("D20 reading and mocked cloud interaction passed")
