import json
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 b=p.chromium.launch()
 page=b.new_page(viewport={"width":1440,"height":900},accept_downloads=True)
 errors=[]
 page.on("pageerror",lambda e:errors.append(str(e)))
 page.goto((root/"project-lab/index.html").as_uri())
 assert page.locator("[data-read-scope]").count()==8
 assert page.locator(".demo").count()==4
 page.locator("#demo-L01 select").select_option("60")
 assert "缩小" in page.locator("#demo-L01").inner_text()
 page.fill("#generalQuestion","测试疑问")
 page.fill("#suggestion","测试建议")
 page.fill("#note-L01","分段疑问")
 page.locator("[data-read-scope=L01] p").first.evaluate("(e)=>{let r=document.createRange();r.selectNodeContents(e);let s=getSelection();s.removeAllRanges();s.addRange(r);e.dispatchEvent(new MouseEvent('mouseup',{bubbles:true}));}")
 page.select_option("#markColor","yellow")
 page.fill("#markNote","批注")
 page.click("#markSave")
 assert "批注" in page.locator("#readingMarks").inner_text()
 page.reload()
 assert page.input_value("#generalQuestion")=="测试疑问"
 assert page.input_value("#suggestion")=="测试建议"
 assert page.input_value("#note-L01")=="分段疑问"
 assert "批注" in page.locator("#readingMarks").inner_text()
 page.locator("[data-tab=work]").click()
 assert not page.locator("#draft-problem").is_visible()
 page.locator("#optionalDrafts summary").click()
 page.fill("#draft-problem","旧草案")
 page.locator("[data-tab=lab]").click()
 assert not page.locator("#cases").is_visible()
 page.locator("#optionalQuiz summary").click()
 page.locator('input[name=S01][value=CRUISE]').check()
 page.click("#evaluate")
 assert "正确 1/14" in page.locator("#evalResult").inner_text()
 page.locator("[data-tab=learn]").click()
 with page.expect_download() as d: page.click("#backup")
 data=json.loads(Path(d.value.path()).read_text())
 assert data["drafts"]["problem"]=="旧草案" and data["readingMarks"][0]["note"]=="批注"
 # mock private API: verify upload path and payload, never contact real private repository
 remote={}
 def api(route):
  req=route.request
  if req.url.endswith("asw-learning-records"): route.fulfill(json={"private":True,"owner":{"login":"chenyifan030206-png"}})
  elif req.method=="GET":
   if remote: route.fulfill(json=remote)
   else: route.fulfill(status=404,json={})
  elif req.method=="PUT":
   import base64
   payload=req.post_data_json
   doc=json.loads(base64.b64decode(payload["content"]))
   assert doc["data"]["question"] in ["测试疑问","更新疑问"]
   assert req.url.endswith("/contents/project-lab/D20.json")
   remote.update(sha="fake",content=payload["content"])
   route.fulfill(json={})
  else: route.fulfill(status=400,json={})
 page.route("https://api.github.com/repos/**",api)
 page.fill("#cloudToken","mock-only")
 page.click("#cloudConnect")
 page.wait_for_function("document.querySelector('#cloudState').textContent.includes('云端已保存')")
 page.fill("#generalQuestion","更新疑问")
 page.wait_for_function("document.querySelector('#cloudState').textContent.includes('云端已保存')",timeout=15000)
 page.set_viewport_size({"width":390,"height":844})
 assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
 assert not errors,errors
 b.close()
print("D20 continuous reading, annotation and mocked cloud sync passed")
