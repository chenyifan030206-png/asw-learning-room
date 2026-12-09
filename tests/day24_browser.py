import json, base64, zipfile
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    b=p.chromium.launch()
    page=b.new_page(viewport={"width":1440,"height":900},accept_downloads=True)
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto((root/"project-lab/d24.html").as_uri())
    assert page.locator(".lesson-card").count()==5
    assert page.locator("#personalFile").count()==0
    assert page.locator("#sourceTabs button").count()==15
    page.locator('#sourceTabs [data-file="application.py"]').click()
    assert page.input_value("#fileSelect")=="application.py"
    assert page.locator("#fileSource .tok-keyword").count()>0
    assert page.locator("#fileSource .tok-comment").count()>0
    assert page.locator("#fileSource .tok-string").count()>0
    page.select_option("#fileSelect","c_probe.c")
    assert page.locator("#fileSource .tok-keyword").count()>0
    page.select_option("#fileSelect","d24_check.py")
    assert page.locator("#fileSource .tok-function").count()>0
    # 新词典默认关闭，原始源码的字符与行号必须完整对应。
    assert not page.locator("#lineDictionary").is_visible()
    all_dict=page.evaluate("window.D24_DICTIONARY")
    for name in ("d23_demo.py","application.py","contracts.py","adapters.py","gate.py","motion.py","scenarios.json","test_architecture.py","ARCHITECTURE.md","SRS.md"):
        assert (root/"mini-adas-acc"/name).read_bytes()==(root/"project-lab/day23-project"/name).read_bytes(),name
    assert len(all_dict)==11
    for name, entries in all_dict.items():
        source=(root/"project-lab/day23-project"/name).read_text(encoding="utf-8")
        assert [e["line"] for e in entries]==source.splitlines(),name
        assert all(e["explanation"].strip() for e in entries),name
        page.select_option("#fileSelect",name)
        assert page.locator("#fileSource").text_content()==source,name
        assert page.locator("#fileSource .dict-line").count()==len(entries)
        # 检查每个文件首尾的真实解释均可打开。
        for n in [1,len(entries)]:
            page.locator(f'#fileSource [data-line="{n}"]').click()
            assert page.locator("#lineDictionary").is_visible()
            assert page.locator("#dictExplanation").inner_text()==entries[n-1]["explanation"]
            page.click("#dictClose")
        assert not page.locator("#lineDictionary").is_visible()
    page.select_option("#fileSelect","application.py")
    page.locator('#fileSource [data-line="7"]').click()
    assert "source.read()" in page.locator("#dictExplanation").inner_text()
    page.keyboard.press("Escape")
    assert not page.locator("#lineDictionary").is_visible()
    page.locator('#fileSource [data-line="19"]').focus()
    page.keyboard.press("Enter")
    assert "Decision" in page.locator("#dictExplanation").inner_text()
    page.click("#dictClose")
    # 跨行选区不弹词典，且按原始源码字符偏移保存批注。
    page.locator("#fileSource").evaluate("""e=>{const a=e.querySelector('[data-line="10"]'),b=e.querySelector('[data-line="11"]');function pos(node,offset){const w=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){if(offset<=n.length)return [n,offset];offset-=n.length;}throw Error('offset');}let r=document.createRange();r.setStart(...pos(a,4));r.setEnd(...pos(b,14));let s=getSelection();s.removeAllRanges();s.addRange(r);e.querySelector('[data-line="11"]').dispatchEvent(new MouseEvent('mouseup',{bubbles:true}));e.querySelector('[data-line="11"]').dispatchEvent(new MouseEvent('click',{bubbles:true}));}""")
    assert page.locator("#markPopup").is_visible()
    assert not page.locator("#lineDictionary").is_visible()
    page.select_option("#markColor","green")
    page.fill("#markComment","源码跨行批注")
    page.click("#markClose")
    page.reload()
    assert "源码跨行批注" in page.locator("#marksList").inner_text()
    page.select_option("#fileSelect","application.py")
    assert page.evaluate("""()=>{let m=state.readingMarks.find(x=>x.comment==="源码跨行批注");return !!m&&document.querySelector("#fileSource").textContent.slice(m.start,m.end)===m.quote&&m.quote.includes("\\n")}""")
    assert not page.locator("#lineDictionary").is_visible()
    page.select_option("#fileSelect","README.md")
    assert page.locator("#fileSource .dict-line").count()==0
    page.select_option("#fileSelect","d23_demo.py")
    cases=json.loads((root/"project-lab/day23-project/scenarios.json").read_text())
    for c in cases["cases"]+cases["sequence"]:
        assert page.evaluate("(f)=>window.d24Decide(f)",c["input"])==c["expected"],c["id"]
    page.click("#nextFrame")
    assert "F02" in page.locator("#caseOutput").inner_text()
    for _ in range(6): page.click("#nextFrame")
    assert "F08" in page.locator("#caseOutput").inner_text()
    assert "8/8" in page.locator("#cycleTrace").inner_text()
    page.select_option("#caseSelect","T08")
    assert "WITHDRAW / STALE" in page.locator("#caseOutput").inner_text()
    page.fill("#studyNotes","D24问题")
    page.fill("#studyFeedback","D24建议")
    page.locator("#D24-C01 [data-scope] p").first.evaluate("""e=>{let r=document.createRange();r.setStart(e.firstChild,0);r.setEnd(e.firstChild,8);let s=getSelection();s.removeAllRanges();s.addRange(r);e.dispatchEvent(new MouseEvent('mouseup',{bubbles:true}));}""")
    page.select_option("#markColor","blue")
    page.fill("#markComment","需求疑问")
    page.click("#markClose")
    # 模拟旧版已保存的个人副本；新界面不显示但必须保留数据。
    page.evaluate('()=>{state.files["d23_demo.py"]="个人源码";persist()}')
    page.reload()
    assert page.input_value("#studyNotes")=="D24问题"
    assert page.evaluate('state.files["d23_demo.py"]')=="个人源码"
    assert "需求疑问" in page.locator("#marksList").inner_text()
    with page.expect_download() as d: page.click("#downloadZip")
    with zipfile.ZipFile(d.value.path()) as z:
        assert z.testzip() is None and len(z.namelist())==15
        for name in z.namelist():
            assert name.startswith("mini-adas-acc/")
            assert z.read(name)==(root/"project-lab/day23-project"/Path(name).name).read_bytes()
    remote={}
    def api(route):
        req=route.request
        if req.url.endswith("/asw-learning-records"):
            route.fulfill(json={"private":True,"owner":{"login":"chenyifan030206-png"}})
        elif req.url.endswith("/contents/project-lab-d24.json"):
            if req.method=="GET": route.fulfill(status=200 if remote else 404,json=remote)
            else:
                body=req.post_data_json
                pack=json.loads(base64.b64decode(body["content"]))
                assert pack["kind"]=="mini-adas-d24-v1"
                remote.update(sha="fake",content=body["content"])
                route.fulfill(json={})
        else: route.abort()
    page.route("https://api.github.com/**",api)
    page.fill("#syncToken","mock-only")
    page.click("#syncConnect")
    page.wait_for_function("document.querySelector('#syncStatus').textContent.includes('云同步成功')")
    page.fill("#studyNotes","D24自动同步")
    page.wait_for_function("document.querySelector('#syncStatus').textContent.includes('云同步成功')")
    assert json.loads(base64.b64decode(remote["content"]))["fields"]["studyNotes"]["value"]=="D24自动同步"
    page.click("#syncDisconnect")
    page.set_viewport_size({"width":390,"height":844})
    page.select_option("#fileSelect","application.py")
    page.locator('#fileSource [data-line="7"]').click()
    assert page.locator("#lineDictionary").is_visible()
    assert page.evaluate("document.querySelector('#lineDictionary').getBoundingClientRect().width <= innerWidth")
    page.click("#dictClose")
    for width in (390, 768, 1024, 1440):
        page.set_viewport_size({"width":width,"height":844})
        for name in all_dict:
            page.select_option("#fileSelect",name)
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"),(width,name)
            assert page.evaluate("()=>{const p=document.querySelector('#fileSource');return p.scrollWidth<=p.clientWidth+1}"),(width,name)
            assert page.locator("#fileSource").text_content()==(root/"project-lab/day23-project"/name).read_text(encoding="utf-8")
    assert not errors,errors
    b.close()
print("D24 browser, 24 independent golden cases plus 8-frame sequence, ZIP and mocked private sync passed")
