import { useState, useRef } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import {
  Upload,
  FileText,
  CheckCircle2,
  AlertCircle,
  Paperclip,
  Loader2,
  Download,
  X,
  Send,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function DossierProspect({ token }: { token: string }) {
  const { data: dossier, isLoading, error } = trpc.dossier.getPublic.useQuery({ token });
  const submitDoc = trpc.dossier.submitDocument.useMutation();
  const submitComplete = trpc.dossier.submitComplete.useMutation();

  const [uploadedDocs, setUploadedDocs] = useState<Record<string, { fileName: string; url: string }>>({});
  const [uploadingDoc, setUploadingDoc] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeDocType, setActiveDocType] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-3" />
          <p className="text-gray-500 text-sm">Chargement du dossier...</p>
        </div>
      </div>
    );
  }

  if (error || !dossier) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h1 className="text-xl font-bold text-gray-900 mb-2">Lien invalide</h1>
          <p className="text-gray-500 text-sm">
            Ce lien de dossier est invalide ou a expiré. Veuillez contacter l'institut pour obtenir un nouveau lien.
          </p>
        </div>
      </div>
    );
  }

  if (dossier.completed || submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full text-center">
          <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h1 className="text-xl font-bold text-gray-900 mb-2">Dossier envoyé !</h1>
          <p className="text-gray-500 text-sm">
            Merci, votre dossier a bien été transmis à l'Institut Taxi. 
            Nous reviendrons vers vous dans les meilleurs délais.
          </p>
        </div>
      </div>
    );
  }

  const documentsRequis = (dossier.documentsRequis as string[]) || [];
  const allUploaded = documentsRequis.length > 0 && documentsRequis.every(doc => uploadedDocs[doc]);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeDocType) return;

    if (file.size > 10 * 1024 * 1024) {
      toast.error("Fichier trop volumineux (max 10 Mo)");
      return;
    }

    setUploadingDoc(activeDocType);
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64 = (reader.result as string).split(",")[1];
        const result = await submitDoc.mutateAsync({
          token,
          documentType: activeDocType!,
          fileName: file.name,
          fileBase64: base64,
          mimeType: file.type,
        });
        setUploadedDocs(prev => ({
          ...prev,
          [activeDocType!]: { fileName: file.name, url: result.url },
        }));
        toast.success(`${activeDocType} uploadé`);
        setUploadingDoc(null);
        setActiveDocType(null);
      };
      reader.readAsDataURL(file);
    } catch {
      toast.error("Erreur lors de l'upload");
      setUploadingDoc(null);
    }
    // Reset input
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmitAll = async () => {
    try {
      await submitComplete.mutateAsync({ token });
      setSubmitted(true);
      toast.success("Dossier envoyé avec succès !");
    } catch {
      toast.error("Erreur lors de l'envoi");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-lg mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm"
              style={{ backgroundColor: "#D4A843", color: "#0A1D3B" }}
            >
              iT
            </div>
            <div>
              <h1 className="text-base font-bold text-gray-900">Institut Taxi</h1>
              <p className="text-xs text-gray-500">Dossier d'inscription</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 py-6 space-y-5">
        {/* Formation info */}
        {dossier.formation && (
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <p className="text-sm font-semibold text-blue-900">
              Formation : {dossier.formation}
            </p>
          </div>
        )}

        {/* Message from institute */}
        {dossier.message && (
          <div className="bg-white rounded-xl shadow-sm border p-4">
            <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Message de l'institut</p>
            <p className="text-sm text-gray-700 whitespace-pre-line">{dossier.message}</p>
          </div>
        )}

        {/* Flyer download */}
        {dossier.flyerUrl && (
          <a
            href={dossier.flyerUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-xl p-4 hover:bg-amber-100 transition-colors"
          >
            <Download className="w-5 h-5 text-amber-600 flex-shrink-0" />
            <div>
              <p className="text-sm font-semibold text-amber-900">Programme de formation</p>
              <p className="text-xs text-amber-700">Cliquez pour télécharger le flyer</p>
            </div>
          </a>
        )}

        {/* Documents to upload */}
        <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
          <div className="px-4 py-3 border-b bg-gray-50">
            <p className="text-sm font-semibold text-gray-900 flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Documents à fournir
            </p>
            <p className="text-xs text-gray-500 mt-0.5">
              {Object.keys(uploadedDocs).length}/{documentsRequis.length} document(s) déposé(s)
            </p>
          </div>

          <div className="divide-y">
            {documentsRequis.map((doc) => {
              const uploaded = uploadedDocs[doc];
              const isUploading = uploadingDoc === doc;

              return (
                <div key={doc} className="px-4 py-3 flex items-center gap-3">
                  <div className="flex-shrink-0">
                    {uploaded ? (
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                    ) : isUploading ? (
                      <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />
                    ) : (
                      <div className="w-5 h-5 rounded-full border-2 border-gray-300" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">{doc}</p>
                    {uploaded && (
                      <p className="text-xs text-green-600 truncate flex items-center gap-1">
                        <Paperclip className="w-3 h-3" />
                        {uploaded.fileName}
                      </p>
                    )}
                  </div>

                  {uploaded ? (
                    <button
                      onClick={() => {
                        setActiveDocType(doc);
                        fileInputRef.current?.click();
                      }}
                      className="text-xs text-blue-600 font-medium hover:underline flex-shrink-0"
                    >
                      Remplacer
                    </button>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-xs gap-1 flex-shrink-0"
                      disabled={isUploading}
                      onClick={() => {
                        setActiveDocType(doc);
                        fileInputRef.current?.click();
                      }}
                    >
                      {isUploading ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <Upload className="w-3 h-3" />
                      )}
                      Déposer
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept="image/*,.pdf,.doc,.docx"
          onChange={handleFileSelect}
        />

        {/* Submit button */}
        <Button
          onClick={handleSubmitAll}
          disabled={!allUploaded || submitComplete.isPending}
          className="w-full py-6 text-base font-semibold gap-2 rounded-xl"
          style={{
            backgroundColor: allUploaded ? "#0A1D3B" : undefined,
            color: allUploaded ? "white" : undefined,
          }}
        >
          {submitComplete.isPending ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Send className="w-5 h-5" />
          )}
          {allUploaded ? "Envoyer mon dossier" : `Déposez tous les documents (${Object.keys(uploadedDocs).length}/${documentsRequis.length})`}
        </Button>

        {!allUploaded && (
          <p className="text-xs text-center text-gray-400">
            Vous devez déposer tous les documents avant de pouvoir envoyer votre dossier
          </p>
        )}

        {/* Footer */}
        <div className="text-center pt-4 pb-8">
          <p className="text-xs text-gray-400">
            Institut Taxi — Formulaire sécurisé
          </p>
        </div>
      </div>
    </div>
  );
}
