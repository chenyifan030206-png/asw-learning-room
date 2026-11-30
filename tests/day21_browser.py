import json, base64, zipfile
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    b=p.chromium.launch(headless=True)
    page=b.new_page(viewport={"width":1440,"height":900},accept_downloads=True)
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto((root/"project-lab/d21.html").as_uri())
    assert page.locator(".lesson-card").count()==10
    assert "49.9004" in page.locator("#result-D21-L04").inner_text()
    assert "36 m" in page.locator("#result-D21-L07").inner_text()
    assert "10 s" in page.locator("#result-D21-L06").inner_text()
    page.locator("#ttcLead").evaluate("(e)=>{e.value=25;e.dispatchEvent(new Event('input'))}")
    assert "无有限值" in page.locator("#result-D21-L06").inner_text()
    page.fill("#studyNotes","D21问题")
    page.fill("#studyFeedback","D21建议")
    page.locator("#D21-L01 [data-scope] p").first.evaluate("""e=>{let r=document.createRange();r.setStart(e.firstChild,0);r.setEnd(e.firstChild,8);let s=getSelection();s.removeAllRanges();s.addRange(r);e.dispatchEvent(new MouseEvent('mouseup',{bubbles:true}));}""")
    page.select_option("#markColor","blue")
    page.fill("#markComment","相对速度疑问")
    page.click("#markClose")
    page.fill("#personalFile","个人源码")
    page.reload()
    assert page.input_value("#studyNotes")=="D21问题"
    assert page.input_value("#personalFile")=="个人源码"
    assert "相对速度疑问" in page.locator("#marksList").inner_text()
    with page.expect_download() as d: page.click("#downloadZip")
    with zipfile.ZipFile(d.value.path()) as z:
        assert z.testzip() is None
        for name in z.namelist():
            assert z.read(name)==(root/"project-lab/day21-project"/name).read_bytes()
        assert len(z.namelist())==6
    remote={}
    def api(route):
        req=route.request
        if req.url.endswith("/asw-learning-records"):
            route.fulfill(json={"private":True,"owner":{"login":"chenyifan030206-png"}})
        elif req.url.endswith("/contents/project-lab-d21.json"):
            if req.method=="GET": route.fulfill(status=200 if remote else 404,json=remote)
            else:
                body=req.post_data_json
                pack=json.loads(base64.b64decode(body["content"]))
                assert pack["kind"]=="mini-adas-d21-v1"
                remote.update(sha="fake",content=body["content"])
                route.fulfill(json={})
        else: route.abort()
    page.route("https://api.github.com/**",api)
    page.fill("#syncToken","mock-only")
    page.click("#syncConnect")
    page.wait_for_function("document.querySelector('#syncStatus').textContent.includes('云同步成功')")
    page.fill("#studyNotes","D21自动同步")
    page.wait_for_function("document.querySelector('#syncStatus').textContent.includes('云同步成功')")
    assert json.loads(base64.b64decode(remote["content"]))["fields"]["studyNotes"]["value"]=="D21自动同步"
    page.click("#syncDisconnect")
    page.set_viewport_size({"width":390,"height":844})
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert not errors,errors
    b.close()
print("D21 browser and mocked private sync passed")
