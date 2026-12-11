import SwiftUI
import Capacitor
import QuickLook
import WebKit

public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        ThelemaViewController()
    }

    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}

/// Igual à tela do Capacitor, mas com um roteador que procura primeiro as páginas
/// que o app baixou do site (Documents/atualiza/<caminho>, gravadas pelo app-nativo.js
/// em Directory.Data) e só depois as que vieram dentro do app.
class ThelemaViewController: CAPBridgeViewController {
    override open func router() -> Router {
        return AtualizaRouter()
    }

    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(AppNativoPlugin())
    }

    // A localização do WKWebView faz o iOS perguntar de novo ("localhost deseja usar a sua localização").
    // As páginas chamam navigator.geolocation; aqui ele passa a usar o plugin Geolocation do Capacitor,
    // que usa só a permissão do app (texto NSLocationWhenInUseUsageDescription do Info.plist).
    override open func webViewConfiguration(for instanceConfiguration: InstanceConfiguration) -> WKWebViewConfiguration {
        let config = super.webViewConfiguration(for: instanceConfiguration)
        let script = WKUserScript(source: ThelemaViewController.geoJS, injectionTime: .atDocumentStart, forMainFrameOnly: false)
        config.userContentController.addUserScript(script)
        return config
    }

    static let geoJS = """
    (function () {
      var geo = navigator.geolocation; if (!geo) return;
      var orig = { get: geo.getCurrentPosition.bind(geo), watch: geo.watchPosition.bind(geo), clear: geo.clearWatch.bind(geo) };
      window.__thelemaGeo = 1;
      function plugin() {
        var C = window.Capacitor; if (!C) return null;
        if (C.Plugins && C.Plugins.Geolocation) return C.Plugins.Geolocation;
        if (!C.nativePromise) return null;
        return {
          getCurrentPosition: function (o) { return C.nativePromise('Geolocation', 'getCurrentPosition', o); },
          watchPosition: function (o, cb) { return Promise.resolve(C.nativeCallback('Geolocation', 'watchPosition', o, cb)); },
          clearWatch: function (o) { return C.nativePromise('Geolocation', 'clearWatch', o); }
        };
      }
      function pos(p) { var c = p.coords || {}; return { timestamp: p.timestamp || Date.now(), coords: { latitude: c.latitude, longitude: c.longitude, accuracy: c.accuracy, altitude: c.altitude == null ? null : c.altitude, altitudeAccuracy: c.altitudeAccuracy == null ? null : c.altitudeAccuracy, heading: c.heading == null ? null : c.heading, speed: c.speed == null ? null : c.speed } }; }
      function erro(e) { var m = (e && e.message) || String(e || ''); var c = /denied|permission|negad|not authorized/i.test(m) ? 1 : (/time/i.test(m) ? 3 : 2); return { code: c, message: m, PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3 }; }
      function opc(o) { o = o || {}; return { enableHighAccuracy: !!o.enableHighAccuracy, timeout: o.timeout || 20000, maximumAge: o.maximumAge || 0 }; }
      geo.getCurrentPosition = function (ok, falha, o) {
        var g = plugin(); if (!g) return orig.get(ok, falha, o);
        g.getCurrentPosition(opc(o)).then(function (p) { if (ok) ok(pos(p)); }, function (e) { if (falha) falha(erro(e)); });
      };
      var ids = {}, prox = 1;
      geo.watchPosition = function (ok, falha, o) {
        var g = plugin(); if (!g) return orig.watch(ok, falha, o);
        var n = prox++;
        ids[n] = g.watchPosition(opc(o), function (p, e) { if (e) { if (falha) falha(erro(e)); } else if (p && ok) ok(pos(p)); });
        return n;
      };
      geo.clearWatch = function (n) {
        var g = plugin(); if (!ids[n] || !g) return orig.clear(n);
        ids[n].then(function (id) { g.clearWatch({ id: id }); }); delete ids[n];
      };
    })();
    """
}

struct AtualizaRouter: Router {
    var basePath: String = ""

    private static let pastaAtualiza: String = {
        let docs = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
        return docs.appendingPathComponent("atualiza", isDirectory: true).path
    }()

    func route(for path: String) -> String {
        var caminho = path
        // /api/* não existe no app: responde 404 (não cai no index.html), igual ao Android.
        if path.hasPrefix("/api/") || path == "/api" {
            return basePath + "/__sem-api__"
        }
        // Sem extensão: rota de página (mesma regra do roteador padrão do Capacitor).
        if URL(fileURLWithPath: path).pathExtension.isEmpty {
            caminho = "/index.html"
        }
        if !caminho.hasPrefix("/") {
            caminho = "/" + caminho
        }
        if !caminho.contains("..") {
            let atualizado = AtualizaRouter.pastaAtualiza + caminho
            var pasta: ObjCBool = false
            if FileManager.default.fileExists(atPath: atualizado, isDirectory: &pasta), !pasta.boolValue {
                return atualizado
            }
        }
        return basePath + caminho
    }
}

/// Abre um arquivo guardado no app (os livros baixados) no leitor do iPhone (Quick Look).
/// Mesmo contrato do Android: AppNativo.abrir({ caminho: <file:// ou caminho>, tipo }).
@objc(AppNativoPlugin)
public class AppNativoPlugin: CAPPlugin, CAPBridgedPlugin, QLPreviewControllerDataSource {
    public let identifier = "AppNativoPlugin"
    public let jsName = "AppNativo"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "abrir", returnType: CAPPluginReturnPromise)
    ]
    private var arquivo: URL?

    @objc func abrir(_ call: CAPPluginCall) {
        guard let caminho = call.getString("caminho") else { call.reject("sem caminho"); return }
        let url = caminho.hasPrefix("file:") ? URL(string: caminho) : URL(fileURLWithPath: caminho)
        guard let url = url, FileManager.default.fileExists(atPath: url.path) else { call.reject("arquivo não existe"); return }
        arquivo = url
        DispatchQueue.main.async {
            let leitor = QLPreviewController()
            leitor.dataSource = self
            self.bridge?.viewController?.present(leitor, animated: true)
            call.resolve()
        }
    }

    public func numberOfPreviewItems(in controller: QLPreviewController) -> Int { arquivo == nil ? 0 : 1 }

    public func previewController(_ controller: QLPreviewController, previewItemAt index: Int) -> QLPreviewItem {
        return arquivo! as NSURL
    }
}
