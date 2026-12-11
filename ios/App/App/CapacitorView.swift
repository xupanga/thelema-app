import SwiftUI
import Capacitor
import QuickLook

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
}

struct AtualizaRouter: Router {
    var basePath: String = ""

    private static let pastaAtualiza: String = {
        let docs = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
        return docs.appendingPathComponent("atualiza", isDirectory: true).path
    }()

    func route(for path: String) -> String {
        var caminho = path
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
