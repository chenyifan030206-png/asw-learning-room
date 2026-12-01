import json, base64, zipfile
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    b=p.chromium.launch()
    page=b.new_page(viewport={"width":1440,"height":900},accept_downloads=True)
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto((root/"project-lab/d23.html").as_uri())
    assert page.locator(".lesson-card").count()==6
    cases=json.loads((root/"project-lab/day23-project/scenarios.json").read_text())
    for c in cases["cases"]+cases["sequence"]:
        assert page.evaluate("(f)=>window.d23Decide(f)",c["input"])==c["expected"],c["id"]
    page.click("#nextFrame")
    assert "F02" in page.locator("#caseOutput").inner_text()
    for _ in range(6): page.click("#nextFrame")
    assert "F08" in page.locator("#caseOutput").inner_text()
    assert "8/8" in page.locator("#cycleTrace").inner_text()
    page.select_option("#caseSelect","T08")
    assert "WITHDRAW / STALE" in page.locator("#caseOutput").inner_text()
    page.fill("#studyNotes","D23问题")
    page.fill("#studyFeedback","D23建议")
    page.locator("#D23-C01 [data-scope] p").first.evaluate("""e=>{let r=document.createRange();r.setStart(e.firstChild,0);r.setEnd(e.firstChild,8);let s=getSelection();s.removeAllRanges();s.addRange(r);e.dispatchEvent(new MouseEvent('mouseup',{bubbles:true}));}""")
    page.select_option("#markColor","blue")
    page.fill("#markComment","需求疑问")
    page.click("#markClose")
    page.fill("#personalFile","个人源码")
    page.reload()
    assert page.input_value("#studyNotes")=="D23问题"
    assert page.input_value("#personalFile")=="个人源码"
    assert "需求疑问" in page.locator("#marksList").inner_text()
    with page.expect_download() as d: page.click("#downloadZip")
    with zipfile.ZipFile(d.value.path()) as z:
        assert z.testzip() is None and len(z.namelist())==12
        for name in z.namelist():
            assert name.startswith("D23-architecture-reference/")
            assert z.read(name)==(root/"project-lab/day23-project"/Path(name).name).read_bytes()
    remote={}
    def api(route):
        req=route.request
        if req.url.endswith("/asw-learning-records"):
            route.fulfill(json={"private":True,"owner":{"login":"chenyifan030206-png"}})
        elif req.url.endswith("/contents/project-lab-d23.json"):
            if req.method=="GET": route.fulfill(status=200 if remote else 404,json=remote)
            else:
                body=req.post_data_json
                pack=json.loads(base64.b64decode(body["content"]))
                assert pack["kind"]=="mini-adas-d23-v1"
                remote.update(sha="fake",content=body["content"])
                route.fulfill(json={})
        else: route.abort()
    page.route("https://api.github.com/**",api)
    page.fill("#syncToken","mock-only")
    page.click("#syncConnect")
    page.wait_for_function("document.querySelector('#syncStatus').textContent.includes('云同步成功')")
    page.fill("#studyNotes","D23自动同步")
    page.wait_for_function("document.querySelector('#syncStatus').textContent.includes('云同步成功')")
    assert json.loads(base64.b64decode(remote["content"]))["fields"]["studyNotes"]["value"]=="D23自动同步"
    page.click("#syncDisconnect")
    page.set_viewport_size({"width":390,"height":844})
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert not errors,errors
    b.close()
print("D23 browser, 24 independent golden cases plus 8-frame sequence, ZIP and mocked private sync passed")
