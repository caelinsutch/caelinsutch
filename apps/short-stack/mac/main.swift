import AppKit
import WebKit

@MainActor
final class Game: NSObject, NSApplicationDelegate, WKNavigationDelegate {
    private let window = NSWindow(contentRect: NSRect(x: 0,y: 0,width: 1060,height: 780),
                                  styleMask: [.titled,.closable,.miniaturizable,.resizable],
                                  backing: .buffered, defer: false)
    private let view = WKWebView()
    private let sensor = Process()
    private let pipe = Pipe()
    private var timer: Timer?
    private var pending = ""
    private var roll: Double?
    private var gravity = 1.0
    private var last = 0.0
    private var busy = false
    private let test = CommandLine.arguments.contains("--test")

    func applicationDidFinishLaunching(_ notification: Notification) {
        let menu = NSMenu()
        let appMenu = NSMenu()
        let item = NSMenuItem()
        menu.addItem(item)
        item.submenu = appMenu
        appMenu.addItem(withTitle: "Quit Short Stack", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
        NSApp.mainMenu = menu
        window.title = "Short Stack"
        window.minSize = NSSize(width: 540,height: 540)
        window.contentView = view
        window.isReleasedWhenClosed = false
        window.center()
        window.makeKeyAndOrderFront(nil)
        window.makeFirstResponder(view)
        NSApp.activate(ignoringOtherApps: true)
        view.navigationDelegate = self
        guard let url = Bundle.main.url(forResource: "index", withExtension: "html") else { fatalError("Missing game") }
        view.loadFileURL(url, allowingReadAccessTo: url.deletingLastPathComponent())
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        guard let executable = Bundle.main.executableURL else { return }
        sensor.executableURL = executable.deletingLastPathComponent().appendingPathComponent("tilt")
        sensor.standardOutput = pipe
        pipe.fileHandleForReading.readabilityHandler = { [weak self] handle in
            let data = handle.availableData
            if data.isEmpty { handle.readabilityHandler = nil; return }
            Task { @MainActor in self?.consume(String(decoding: data, as: UTF8.self)) }
        }
        do { try sensor.run() } catch { print(error) }
        timer = Timer.scheduledTimer(withTimeInterval: 0.02, repeats: true) { [weak self] _ in
            MainActor.assumeIsolated { self?.sendMotion() }
        }
        if test {
            Task {
                try? await Task.sleep(for: .seconds(2))
                do {
                    if let path = ProcessInfo.processInfo.environment["SCREENSHOT"] {
                        let image = try await view.takeSnapshot(configuration: nil)
                        if let data = image.tiffRepresentation,
                           let bitmap = NSBitmapImageRep(data: data) {
                            try bitmap.representation(using: .png, properties: [:])?.write(to: URL(fileURLWithPath: path))
                        }
                    }
                    let status = try await view.evaluateJavaScript("JSON.stringify([sensor,raw,forceG,typeof planck,document.querySelector('#start').disabled])")
                    print(status ?? "no status")
                    // Other apps can take focus during the unattended sensor test.
                    _ = try await view.evaluateJavaScript("window.onblur = null; toggle(); 'started'")
                    for _ in 0..<30 {
                        try await Task.sleep(for: .milliseconds(500))
                        let advanced = try await view.evaluateJavaScript("elapsed >= 2 || !sensor")
                        if advanced as? Bool == true { break }
                    }
                    print(try await view.evaluateJavaScript("JSON.stringify([state,points,elapsed,prev,performance.now(),document.visibilityState,window.lastError])") ?? "no state")
                } catch { print(error) }
                fflush(nil)
                NSApp.terminate(nil)
            }
        }
    }

    private func consume(_ text: String) {
        pending += text
        while let end = pending.firstIndex(of: "\n") {
            let xyz = pending[..<end].split(separator: " ").compactMap { Double($0) }
            pending.removeSubrange(...end)
            guard xyz.count == 3 else { continue }
            let angle = atan2(xyz[0], -xyz[2])
            let norm = sqrt(xyz.reduce(0) { $0 + $1 * $1 })
            gravity = roll == nil ? norm : 0.72 * gravity + 0.28 * norm
            roll = 0.84 * (roll ?? angle) + 0.16 * angle
            last = ProcessInfo.processInfo.systemUptime
        }
    }

    private func sendMotion() {
        guard !busy, let roll, ProcessInfo.processInfo.systemUptime - last < 0.4 else { return }
        busy = true
        view.evaluateJavaScript("receiveMotion({data:'\(roll) \(gravity)'})") { [weak self] _,_ in self?.busy = false }
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { true }
    func applicationWillTerminate(_ notification: Notification) {
        timer?.invalidate()
        pipe.fileHandleForReading.readabilityHandler = nil
        if sensor.isRunning { sensor.terminate(); sensor.waitUntilExit() }
    }
}
let app = NSApplication.shared
let game = Game()
app.setActivationPolicy(.regular)
app.delegate = game
app.run()
