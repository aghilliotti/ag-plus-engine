"""Exercise the playable starter with real keyboard and touch events."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(has_touch=True, viewport={"width":390,"height":780})
    errors=[]
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.goto(Path("examples/game.html").resolve().as_uri()+"?test")
    def step(n):
        return page.evaluate("n=>{game.step(n); return game.state()}", n)
    assert not step(200)["started"]
    page.screenshot(path="dist/game-start.jpg")
    page.tap("#right")
    assert step(150)["score"] == 0
    for score, moves in enumerate(["LL","RR","L","R","LL"],1):
        for key in moves:
            page.keyboard.press("ArrowLeft" if key=="L" else "ArrowRight")
        assert step(149)["score"]==score-1
        state=step(1)
        assert state["score"]==score
    assert state["won"]
    assert step(500)==state
    page.tap("#reset")
    assert step(1)["score"]==0
    page.tap("#left")
    assert step(150)["score"]==1
    page.keyboard.press("r")
    assert not step(1)["started"]
    assert not errors,errors
    browser.close()
    print("Gold Rush passed keyboard, touch, miss, win, replay and reset.")
