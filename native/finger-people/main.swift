import Cocoa

typealias P = CGPoint
func + (a: P, b: P) -> P { P(x: a.x + b.x, y: a.y + b.y) }
func - (a: P, b: P) -> P { P(x: a.x - b.x, y: a.y - b.y) }
func * (a: P, b: CGFloat) -> P { P(x: a.x * b, y: a.y * b) }
func length(_ p: P) -> CGFloat { hypot(p.x, p.y) }
func color(_ n: Int) -> NSColor {
  NSColor(
    srgbRed: CGFloat(n >> 16) / 255, green: CGFloat(n >> 8 & 255) / 255,
    blue: CGFloat(n & 255) / 255, alpha: 1)
}
let ink = color(0x24211e)
let paper = color(0xfff6df)
let colors = [0xff6242, 0x6697ff, 0xffc322, 0xf692be, 0x61bd89].map(color)
func oval(_ x: CGFloat, _ y: CGFloat, _ w: CGFloat, _ h: CGFloat, _ c: NSColor) {
  c.setFill()
  NSBezierPath(ovalIn: CGRect(x: x - w / 2, y: y - h / 2, width: w, height: h)).fill()
}
func curve(_ a: P, _ b: P, _ c: P, _ width: CGFloat = 3) {
  let path = NSBezierPath()
  path.move(to: a)
  path.curve(to: c, controlPoint1: b, controlPoint2: b)
  path.lineWidth = width
  path.lineCapStyle = .round
  ink.setStroke()
  path.stroke()
}
func label(_ s: String, _ y: CGFloat, _ size: CGFloat, _ bold: Bool = false) {
  let base = NSFont.systemFont(ofSize: size, weight: bold ? .black : .semibold)
  let descriptor = base.fontDescriptor.withDesign(.rounded) ?? base.fontDescriptor
  let attrs: [NSAttributedString.Key: Any] = [
    .font: NSFont(descriptor: descriptor, size: size) ?? base,
    .foregroundColor: ink, .kern: bold ? -size * 0.045 : 0,
  ]
  s.draw(at: P(x: -s.size(withAttributes: attrs).width / 2, y: y), withAttributes: attrs)
}

final class Person {
  let id: AnyHashable
  let kind: Int
  var p: P, target: P, v = P.zero
  var scale: CGFloat = 0, speed: CGFloat = 0
  var gone = false
  var hands = [Int: P]()
  init(_ id: AnyHashable, _ kind: Int, _ point: P) {
    self.id = id
    self.kind = kind
    p = point
    target = point
  }
  func step(_ dt: CGFloat) {
    v = v + ((target - p) * 430 - v * 34) * dt
    p = p + v * dt
    speed += (((gone ? 0 : 1) - scale) * 350 - speed * 24) * dt
    scale += speed * dt
    hands.removeAll()
  }
  func paint(_ time: CGFloat) {
    guard scale > 0 else { return }
    let ctx = NSGraphicsContext.current!.cgContext
    ctx.saveGState()
    defer { ctx.restoreGState() }
    ctx.translateBy(x: p.x, y: p.y)
    ctx.scaleBy(x: scale, y: scale)
    let phase = time * 3 + CGFloat(kind) * 1.7
    let run = min(1, length(v) / 250)
    let bounce = sin(phase) * 3 + run * abs(sin(time * 15)) * 8
    oval(0, -72, 85, 10, ink.withAlphaComponent(0.10))
    for sign: CGFloat in [-1, 1] {
      let foot = P(
        x: sign * (19 + run * cos(time * 15) * 14),
        y: -66 + max(0, sign * sin(time * 15)) * run * 19)
      curve(P(x: sign * 16, y: -25 + bounce), foot + P(x: sign * 4, y: 14), foot, 5)
      oval(foot.x + sign * 4, foot.y, 21, 11, ink)
      let reach = hands[Int(sign)].map { ($0 - p) * (1 / max(scale, 0.2)) }
      let hand =
        reach
        ?? P(
          x: sign * 67, y: kind == 0 && sign < 0 ? 34 + sin(phase * 2) * 10 : -23 + sin(phase) * 9)
      curve(P(x: sign * 32, y: bounce), P(x: sign * 56, y: hand.y * 0.2 - 9), hand, 5)
      oval(hand.x, hand.y, 12, 12, ink)
    }
    ctx.translateBy(x: 0, y: bounce)
    ctx.rotate(by: min(0.32, max(-0.32, -v.x / 1550)) + sin(phase) * 0.055)
    let fill = colors[kind]
    switch kind {
    case 0:
      oval(0, 2, 104, 108, fill)
      for i: CGFloat in [-1, 0, 1] {
        curve(P(x: i * 7, y: 52), P(x: i * 8, y: 62), P(x: i * 13, y: 68 - abs(i) * 5), 3)
      }
    case 1:
      fill.setFill()
      NSBezierPath(
        roundedRect: CGRect(x: -44, y: -51, width: 88, height: 128), xRadius: 42, yRadius: 42
      ).fill()
    case 2:
      for i in 0..<8 {
        let a = CGFloat(i) * CGFloat.pi / 4
        oval(cos(a) * 39, sin(a) * 39, 48, 48, fill)
      }
      oval(0, 0, 86, 86, fill)
    case 3:
      fill.setFill()
      NSBezierPath(
        roundedRect: CGRect(x: -52, y: -50, width: 104, height: 99), xRadius: 23, yRadius: 23
      ).fill()
      oval(-30, 45, 43, 49, fill)
      oval(30, 45, 43, 49, fill)
    default:
      oval(0, -6, 119, 92, fill)
      for s: CGFloat in [-1, 1] { oval(s * 24, 25, 52, 56, fill) }
    }
    let blink = phase.truncatingRemainder(dividingBy: 11) < 0.34
    let eyes: CGFloat = kind == 4 ? 24 : 15
    let y: CGFloat = kind == 4 ? 22 : 10
    for s: CGFloat in [-1, 1] {
      if kind == 1 || kind == 4 { oval(s * eyes, y, 28, 32, .white) }
      oval(s * eyes + max(-5, min(5, v.x / 100)), y, 10, blink ? 2 : 16, ink)
      if kind == 2 || kind == 3 { oval(s * 30, -5, 14, 8, color(0xf26757)) }
    }
    if run > 0.7 {
      oval(0, -12, 12, 17, ink)
    } else {
      let w: CGFloat = kind == 4 ? 24 : 12
      curve(P(x: -w, y: -7), P(x: 0, y: hands.isEmpty ? -19 : -27), P(x: w, y: -7), 3.6)
    }
  }
}

final class Stage: NSView {
  // Keep the restriction local to one multi-finger sequence.
  var previousOptions: NSApplication.PresentationOptions?
  var bypass = false
  func protect(_ count: Int, focused: Bool) {
    if count == 0 { bypass = false }
    if !focused || count == 0 || bypass {
      if let saved = previousOptions {
        previousOptions = nil
        NSApp.presentationOptions = saved
      }
    } else if count >= 2 && previousOptions == nil {
      let saved = NSApp.presentationOptions
      previousOptions = saved
      var options = saved.subtracting([.autoHideDock, .autoHideMenuBar])
      options.formUnion([.hideDock, .hideMenuBar, .disableProcessSwitching])
      NSApp.presentationOptions = options
    }
  }
  func releaseProtection() {
    bypass = true
    protect(1, focused: false)
  }
  var people = [Person]()
  var idle = true
  var last = CACurrentMediaTime()
  var emptySince = CACurrentMediaTime()
  var next = 0
  var unit: CGFloat { min(bounds.width / 940, bounds.height / 580) }
  var extent: P { P(x: bounds.midX / unit - 90, y: bounds.midY / unit - 160) }
  // Invert the touch mapping before spring motion and collision correction.
  func padPosition(_ target: P) -> P {
    P(x: 78 * target.x / extent.x, y: 43 * target.y / extent.y)
  }
  func drawPad(_ ctx: CGContext) {
    ctx.saveGState()
    defer { ctx.restoreGState() }
    ctx.translateBy(x: 0, y: -bounds.midY / unit + 93)
    let pad = NSBezierPath(
      roundedRect: CGRect(x: -90, y: -55, width: 180, height: 110), xRadius: 13, yRadius: 13)
    ink.withAlphaComponent(0.05).setFill()
    pad.fill()
    ink.withAlphaComponent(0.28).setStroke()
    pad.lineWidth = 2
    pad.stroke()
    for person in people where !person.gone {
      let pos = padPosition(person.target)
      oval(pos.x, pos.y, 21, 21, colors[person.kind].withAlphaComponent(0.24))
      oval(pos.x, pos.y, 13, 13, colors[person.kind])
    }
  }
  func demo() {
    idle = true
    people = (0..<5).map { Person("demo\($0)", $0, P(x: CGFloat($0 - 2) * 155, y: -25)) }
  }
  func update(_ points: [AnyHashable: P]) {
    if idle {
      guard !points.isEmpty else { return }
      people.removeAll()
      idle = false
    }
    for person in people where !person.gone {
      if let point = points[person.id] { person.target = point } else { person.gone = true }
    }
    for (key, point) in points.sorted(by: { $0.value.x < $1.value.x }) {
      if people.contains(where: { !$0.gone && $0.id == key }) { continue }
      let used = people.filter { !$0.gone }.map { $0.kind }
      for _ in 0..<5 {
        let k = next
        next = (next + 1) % 5
        if !used.contains(k) {
          people.append(Person(key, k, point))
          break
        }
      }
    }
    if points.isEmpty { emptySince = CACurrentMediaTime() }
  }
  func readTouches(_ event: NSEvent) {
    var contacts = [AnyHashable: P]()
    for touch in event.touches(matching: .touching, in: self) {
      let p = touch.normalizedPosition
      contacts[AnyHashable(touch.identity as! NSObject)] = P(
        x: (2 * p.x - 1) * extent.x, y: (2 * p.y - 1) * extent.y)
    }
    protect(contacts.count, focused: window?.isKeyWindow == true && NSApp.isActive)
    update(contacts)
  }
  override func touchesBegan(with event: NSEvent) { readTouches(event) }
  override func touchesMoved(with event: NSEvent) { readTouches(event) }
  override func touchesEnded(with event: NSEvent) { readTouches(event) }
  override func touchesCancelled(with event: NSEvent) {
    protect(0, focused: false)
    update([:])
  }
  var touching: Bool { !idle && people.contains { !$0.gone && $0.id != AnyHashable("mouse") } }
  override func mouseDown(with event: NSEvent) {
    guard !touching else { return }
    let p =
      (convert(event.locationInWindow, from: nil) - P(x: bounds.midX, y: bounds.midY + 60 * unit))
      * (1 / unit)
    update([
      "mouse": P(x: max(-extent.x, min(extent.x, p.x)), y: max(-extent.y, min(extent.y, p.y)))
    ])
  }
  override func mouseDragged(with event: NSEvent) { mouseDown(with: event) }
  override func mouseUp(with event: NSEvent) { if !touching { update([:]) } }
  private var joined = Set<Set<ObjectIdentifier>>()
  private var lastTap: CFTimeInterval = -.infinity
  var tap: () -> Void = {
    NSHapticFeedbackManager.defaultPerformer.perform(.alignment, performanceTime: .drawCompleted)
  }

  func tick() {
    let now = CACurrentMediaTime()
    let dt = min(0.033, now - last)
    last = now
    if !idle && people.isEmpty && now - emptySince > 1.6 { demo() }
    for person in people { person.step(dt) }
    people.removeAll { $0.gone && $0.scale < 0.01 }
    let live = people.filter { !$0.gone }.sorted { $0.p.x < $1.p.x }
    // Separate close contacts without changing which finger owns each person.
    if !idle && live.count > 1 {
      for _ in 0..<5 {
        for (i, a) in live.enumerated() {
          for b in live.dropFirst(i + 1) {
            let delta = b.p - a.p
            let distance = length(delta)
            if distance >= 123 { continue }
            let axis = distance < 0.01 ? P(x: 1, y: 0) : delta * (1 / distance)
            let shift = axis * ((123 - distance) / 2)
            a.p = a.p - shift
            b.p = b.p + shift
            for actor in [a, b] {
              actor.p.x = min(extent.x, max(-extent.x, actor.p.x))
              actor.p.y = min(extent.y, max(-extent.y, actor.p.y))
            }
          }
        }
      }
    }
    var pairs = Set<Set<ObjectIdentifier>>()
    for (a, b) in zip(live, live.dropFirst()) {
      let d = b.p - a.p
      let pair: Set = [ObjectIdentifier(a), ObjectIdentifier(b)]
      // Keep hands linked through small movements near the threshold.
      let margin: CGFloat = joined.contains(pair) ? 12 : 0
      if length(d) < 195 + margin && abs(d.y) < 110 + margin {
        if !idle { pairs.insert(pair) }
        let joint = (a.p + b.p) * 0.5 + P(x: 0, y: idle ? -14 : 14 + sin(now * 6) * 9)
        a.hands[1] = joint
        b.hands[-1] = joint
      }
    }
    if !pairs.isSubset(of: joined) && now - lastTap >= 0.12 {
      lastTap = now
      tap()
    }
    joined = pairs
    needsDisplay = true
  }
  override func draw(_ rect: NSRect) {
    paper.setFill()
    bounds.fill()
    let ctx = NSGraphicsContext.current!.cgContext
    ctx.translateBy(x: bounds.midX, y: bounds.midY)
    ctx.scaleBy(x: unit, y: unit)
    if !idle {
      drawPad(ctx)
      ctx.translateBy(x: 0, y: 60)
    }
    if idle {
      label("Finger People", 104, 80, true)
      label("Each finger moves one person. Slide two fingers together to hold hands.", -203, 20)
      label("Or click and drag with the mouse.", -236, 17)
    }
    for person in people { person.paint(last) }
    if previousOptions != nil {
      label("Esc to restore shortcuts", -bounds.midY / unit - 48, 14)
    }
    if !idle {
      for person in people {
        if let h = person.hands[1] {
          ctx.saveGState()
          ctx.translateBy(x: h.x, y: h.y + 78 + sin(last * 5) * 4)
          color(0xf74036).setFill()
          let heart = NSBezierPath()
          heart.move(to: P(x: 0, y: -10))
          for s: CGFloat in [1, -1] {
            if s > 0 {
              heart.curve(
                to: P(x: 0, y: 6), controlPoint1: P(x: 23, y: 6), controlPoint2: P(x: 7, y: 16))
            } else {
              heart.curve(
                to: P(x: 0, y: -10), controlPoint1: P(x: -7, y: 16), controlPoint2: P(x: -23, y: 6))
            }
          }
          heart.fill()
          ctx.restoreGState()
        }
      }
    }
  }
}

// Reuse the artwork at full resolution for the Finder icon.
func writeIcon() {
  let bitmap = NSBitmapImageRep(
    bitmapDataPlanes: nil, pixelsWide: 1024, pixelsHigh: 1024, bitsPerSample: 8, samplesPerPixel: 4,
    hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
  NSGraphicsContext.saveGraphicsState()
  NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: bitmap)
  let ctx = NSGraphicsContext.current!.cgContext
  paper.setFill()
  NSBezierPath(
    roundedRect: CGRect(x: 100, y: 100, width: 824, height: 824), xRadius: 185, yRadius: 185
  ).fill()
  ctx.translateBy(x: 512, y: 510)
  ctx.scaleBy(x: 4.7, y: 4.7)
  let person = Person("icon", 0, .zero)
  person.scale = 1
  person.paint(0.5)
  NSGraphicsContext.restoreGraphicsState()
  try! bitmap.representation(using: .png, properties: [:])!.write(
    to: URL(fileURLWithPath: "icon.png"))
}
if CommandLine.arguments.contains("--icon") {
  writeIcon()
  exit(0)
}
let app = NSApplication.shared
if !CommandLine.arguments.contains("--test") { app.setActivationPolicy(.regular) }
let window = NSWindow(
  contentRect: NSRect(x: 0, y: 0, width: 1020, height: 650),
  styleMask: [.titled, .closable, .miniaturizable, .resizable, .fullSizeContentView],
  backing: .buffered, defer: false)
window.title = "Finger People"
window.titleVisibility = .hidden
window.titlebarAppearsTransparent = true
window.minSize = NSSize(width: 520, height: 350)
window.backgroundColor = paper
let stage = Stage(frame: window.contentView!.bounds)
stage.allowedTouchTypes = [.indirect]
stage.wantsRestingTouches = true
window.contentView = stage
stage.demo()
if CommandLine.arguments.contains("--test") {
  var taps = 0
  stage.tap = { taps += 1 }
  for p in stage.people { p.scale = 1 }
  stage.tick()
  precondition(taps == 0)
  let bitmap = stage.bitmapImageRepForCachingDisplay(in: stage.bounds)!
  stage.cacheDisplay(in: stage.bounds, to: bitmap)
  try! bitmap.representation(using: .png, properties: [:])!.write(
    to: URL(fileURLWithPath: "preview.png"))
  precondition(stage.padPosition(stage.extent) == P(x: 78, y: 43))
  precondition(stage.padPosition(.zero) == .zero)
  stage.update([1: .zero, 2: P(x: 150, y: 0)])
  stage.tick()
  precondition(stage.people.count == 2 && stage.people[0].hands.count == 1)
  precondition(taps == 1)
  Thread.sleep(forTimeInterval: 0.14)
  stage.tick()
  precondition(taps == 1)
  let second = stage.people[1]
  second.p = P(x: 240, y: 0)
  second.target = second.p
  stage.tick()
  precondition(taps == 1 && second.hands.isEmpty)
  second.p = P(x: 150, y: 0)
  second.target = second.p
  stage.tick()
  precondition(taps == 2)
  let first = stage.people[0]
  stage.update([1: P(x: 280, y: 0), 2: .zero])
  precondition(first.target.x == 280)
  stage.update([2: .zero])
  precondition(first.gone && !stage.people[1].gone)
  stage.update([3: .zero, 4: .zero])
  stage.tick()
  let pair = stage.people.filter { !$0.gone }
  precondition(length(pair[0].p - pair[1].p) >= 122)
  stage.update([:])
  stage.update([
    1: P(x: -290, y: 0), 2: P(x: -145, y: 0), 3: .zero, 4: P(x: 145, y: 0), 5: P(x: 290, y: 0),
  ])
  stage.tick()
  let group = stage.people.filter { !$0.gone }
  precondition(Set(group.map { $0.kind }).count == 5)
  precondition(group.map { $0.hands.count } == [1, 2, 2, 2, 1])
  stage.update([:])
  precondition(stage.people.allSatisfy { $0.gone })
  let original = app.presentationOptions
  stage.protect(1, focused: true)
  precondition(app.presentationOptions == original)
  stage.protect(3, focused: true)
  precondition(app.presentationOptions.contains(.disableProcessSwitching))
  stage.releaseProtection()
  stage.protect(3, focused: true)
  precondition(app.presentationOptions == original)
  stage.protect(0, focused: true)
  stage.protect(2, focused: true)
  precondition(app.presentationOptions.contains(.hideDock))
  stage.protect(0, focused: true)
  precondition(app.presentationOptions == original)
  stage.protect(4, focused: true)
  stage.protect(4, focused: false)
  precondition(app.presentationOptions == original)
  print("Contact, haptic and presentation tests passed")
  exit(0)
}
let menu = NSMenu()
let item = menu.addItem(withTitle: "Finger People", action: nil, keyEquivalent: "")
let sub = NSMenu()
sub.addItem(
  withTitle: "Quit Finger People", action: #selector(NSApplication.terminate(_:)),
  keyEquivalent: "q")
item.submenu = sub
app.mainMenu = menu
NotificationCenter.default.addObserver(
  forName: NSWindow.willCloseNotification, object: window, queue: .main
) { _ in app.terminate(nil) }
NotificationCenter.default.addObserver(
  forName: NSWindow.didResignKeyNotification, object: window, queue: .main
) { _ in stage.update([:]) }
NSEvent.addLocalMonitorForEvents(matching: .keyDown) { event in
  if event.keyCode == 53 && stage.previousOptions != nil {
    stage.releaseProtection()
    return nil
  }
  return event
}
for name in [
  NSApplication.willResignActiveNotification, NSApplication.willTerminateNotification,
  NSWindow.didResignKeyNotification, NSWindow.willEnterFullScreenNotification,
  NSWindow.willExitFullScreenNotification,
] {
  NotificationCenter.default.addObserver(forName: name, object: nil, queue: .main) { _ in
    stage.protect(0, focused: false)
  }
}
window.center()
window.makeKeyAndOrderFront(nil)
app.activate(ignoringOtherApps: true)
let timer = Timer(timeInterval: 1 / 60, repeats: true) { _ in stage.tick() }
RunLoop.main.add(timer, forMode: .common)
app.run()
