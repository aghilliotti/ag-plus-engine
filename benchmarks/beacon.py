"""Exercise a local Beacon HTML file using browser key events and touch."""
import argparse
import os
from pathlib import Path
from playwright.sync_api import sync_playwright


def check(browser, path, poster):
    errors = []
    page = browser.new_page(viewport={"width": 1152, "height": 648}, has_touch=True)
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(path.resolve().as_uri() + "?test")
    assert page.evaluate("!!window.beacon"), errors
    if poster:
        page.screenshot(path=str(poster), quality=93)

    def advance(ticks):
        return page.evaluate("n=>{beacon.advance(n/120);return beacon.state()}", ticks)

    def jump(key):
        page.keyboard.press("Arrow" + key)
        return advance(63)

    assert jump("Up")["row"] == 1
    page.keyboard.press("p")
    assert advance(120)["paused"]
    page.keyboard.press("p")
    assert jump("Up")["misses"] == 1
    page.evaluate("beacon.paint()")
    assert advance(105)["row"] == 0
    page.keyboard.press("r")
    for key in ("Up","Left","Up"):
        jump(key)
    assert advance(600)["misses"] == 1, "Stationary player must collide with a passing drone"
    page.keyboard.press("r")
    for key in ("Up","Left","Up","Right","Up"):
        jump(key)
    assert jump("Up")["misses"] == 1
    assert advance(105)["row"] == 5, "Miss must return player to latest checkpoint"
    page.keyboard.press("r")
    # The route is a sequence of real button presses. The hook only advances time.
    for i, key in enumerate("ULURULRULRULRRL", 1):
        state = jump({"U": "Up", "L": "Left", "R": "Right"}[key])
        assert state["row"] == i and state["misses"] == 0, state
        assert state["checkpoint"] == i // 5 * 5, state
        if i % 5 == 0:
            page.evaluate("beacon.paint()")
    assert state["done"] and page.is_visible("#result")
    page.tap("#again")
    assert not advance(1)["done"]
    page.set_viewport_size({"width": 390, "height": 844})
    page.evaluate("beacon.paint()")
    page.tap('[data-hop="0"]')
    assert advance(63)["row"] == 1
    page.tap('[data-hop="-1"]')
    assert advance(63)["lane"] == -1
    page.tap("#reset")
    assert advance(1)["row"] == 0
    assert not errors, errors
    page.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("game", type=Path, nargs="?",
                        default=Path(__file__).resolve().parents[1] / "examples" / "Beacon.html")
    parser.add_argument("--poster", type=Path, help="Destination for the opening JPEG")
    args = parser.parse_args()
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.getenv("CHROME"),
                                    args=["--enable-unsafe-swiftshader"])
        check(browser, args.game, args.poster)
        browser.close()
    print("Beacon passed 15 hops, 3 checkpoints, splash, pause, win, touch and replay.")
