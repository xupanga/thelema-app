import SwiftUI
import Capacitor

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
