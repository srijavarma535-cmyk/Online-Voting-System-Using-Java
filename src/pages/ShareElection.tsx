import { useEffect, useState } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { QRCodeSVG } from "qrcode.react";
import { Copy, Share2, Mail, Eye, CheckCircle2, ArrowLeft } from "lucide-react";
import { toast } from "@/hooks/use-toast";

const ShareElection = () => {
  const { pollId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [adminToken] = useState(location.state?.adminToken || "");
  const [voteUrl, setVoteUrl] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const url = `${window.location.origin}/vote/${pollId}`;
    setVoteUrl(url);
  }, [pollId]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(voteUrl);
    setCopied(true);
    toast({
      title: "Copied!",
      description: "Voting link copied to clipboard",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const shareWhatsApp = () => {
    const text = `🗳️ Cast your vote in this election:\n${voteUrl}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
  };

  const shareEmail = () => {
    const subject = "Your vote is needed!";
    const body = `Hello,\n\nYou're invited to vote in an election. Please use the link below to cast your vote:\n\n${voteUrl}\n\nThank you!`;
    window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const viewResults = () => {
    navigate(`/results/${pollId}`, { state: { adminToken } });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5">
      {/* Navigation */}
      <nav className="border-b bg-background/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <Button variant="ghost" onClick={() => navigate("/")} className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Button>
        </div>
      </nav>

      <div className="flex items-center justify-center p-4 py-12">
        <Card className="w-full max-w-2xl shadow-strong">
          <CardHeader>
            <div className="flex items-center justify-center mb-4">
              <div className="p-4 bg-accent/10 rounded-full">
                <CheckCircle2 className="h-12 w-12 text-accent" />
              </div>
            </div>
            <CardTitle className="text-3xl font-bold text-center bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Election Created Successfully!
            </CardTitle>
            <CardDescription className="text-center text-base">
              Share your election using the link or QR code below
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* QR Code */}
            <div className="flex flex-col items-center gap-4">
              <div className="p-6 bg-white rounded-xl shadow-medium">
                <QRCodeSVG value={voteUrl} size={220} level="H" includeMargin />
              </div>
              <p className="text-sm text-muted-foreground text-center">
                Voters can scan this QR code to vote
              </p>
            </div>

            {/* Voting URL */}
            <div className="space-y-2">
              <label className="text-sm font-semibold">Voting Link</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={voteUrl}
                  readOnly
                  className="flex-1 px-4 py-3 bg-muted rounded-lg text-sm font-mono"
                />
                <Button onClick={copyToClipboard} variant={copied ? "default" : "outline"} className="gap-2">
                  {copied ? <CheckCircle2 className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {copied ? "Copied" : "Copy"}
                </Button>
              </div>
            </div>

            {/* Share Buttons */}
            <div className="space-y-3">
              <label className="text-sm font-semibold">Share Election</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Button onClick={shareWhatsApp} variant="outline" className="w-full gap-2">
                  <Share2 className="h-4 w-4" />
                  Share via WhatsApp
                </Button>
                <Button onClick={shareEmail} variant="outline" className="w-full gap-2">
                  <Mail className="h-4 w-4" />
                  Share via Email
                </Button>
              </div>
            </div>

            {/* View Results Button */}
            <div className="pt-4">
              <Button onClick={viewResults} className="w-full" size="lg">
                <Eye className="h-4 w-4 mr-2" />
                View Live Results
              </Button>
              <p className="text-xs text-muted-foreground text-center mt-3">
                🔒 Only you can access the results with your admin link
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ShareElection;
