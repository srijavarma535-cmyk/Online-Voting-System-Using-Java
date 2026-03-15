import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Vote as VoteIcon, BarChart3, UserPlus, Shield, Link as LinkIcon, TrendingUp } from "lucide-react";

const Index = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: Shield,
      title: "Secure Voting",
      description: "One vote per person with secure voter identification",
    },
    {
      icon: UserPlus,
      title: "Easy Setup",
      description: "Create elections in seconds with multiple candidates",
    },
    {
      icon: LinkIcon,
      title: "Shareable Links",
      description: "Share via QR codes, WhatsApp, or email instantly",
    },
    {
      icon: TrendingUp,
      title: "Real-time Results",
      description: "Track votes live with beautiful charts and analytics",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5">
      {/* Navigation */}
      <nav className="border-b bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <VoteIcon className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-bold">VoteEasy</h1>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => navigate("/")}>Home</Button>
            <Button variant="ghost" onClick={() => navigate("/create")}>Create</Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center max-w-4xl mx-auto space-y-8">
          <div className="space-y-4">
            <div className="inline-block mb-4 px-4 py-2 bg-primary/10 rounded-full">
              <span className="text-sm font-semibold text-primary">🗳️ Secure Online Voting System</span>
            </div>
            <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-primary via-primary to-accent bg-clip-text text-transparent animate-fade-in">
              Create Elections.<br />Collect Votes Securely.
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              A modern, secure platform for conducting online elections with real-time results, QR code sharing, and one-vote-per-person protection.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button
              size="lg"
              onClick={() => navigate("/create")}
              className="text-lg px-8 py-6 shadow-medium hover:shadow-strong transition-all hover:scale-105"
            >
              <UserPlus className="mr-2 h-5 w-5" />
              Create Election
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate("/create")}
              className="text-lg px-8 py-6 hover:scale-105 transition-all"
            >
              <VoteIcon className="mr-2 h-5 w-5" />
              Vote Now
            </Button>
          </div>
        </div>

        {/* Features Grid */}
        <div className="mt-24 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
          {features.map((feature, index) => (
            <Card
              key={index}
              className="hover:shadow-medium transition-all hover:-translate-y-1 duration-300"
            >
              <CardHeader>
                <feature.icon className="h-10 w-10 text-primary mb-2" />
                <CardTitle className="text-xl">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base">
                  {feature.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* How It Works */}
        <div className="mt-24 max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4">How It Works</h2>
          <p className="text-center text-muted-foreground mb-12">Set up your election in three simple steps</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: "1", title: "Create Election", desc: "Set up election title and add candidates. Get instant shareable link and QR code." },
              { step: "2", title: "Share & Vote", desc: "Share via WhatsApp, email, or QR code. Voters cast their vote securely." },
              { step: "3", title: "View Results", desc: "Track live results with charts. Only election creator can view results." },
            ].map((item, index) => (
              <div key={index} className="text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-gradient-to-r from-primary to-accent text-white text-2xl font-bold flex items-center justify-center mx-auto shadow-medium">
                  {item.step}
                </div>
                <h3 className="text-xl font-semibold">{item.title}</h3>
                <p className="text-muted-foreground text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Call to Action */}
        <div className="mt-24 max-w-3xl mx-auto">
          <Card className="bg-gradient-to-r from-primary to-accent text-white shadow-strong">
            <CardHeader className="text-center">
              <CardTitle className="text-3xl mb-2">Ready to Start?</CardTitle>
              <CardDescription className="text-white/90 text-lg">
                Create your first election now and experience secure online voting
              </CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center pb-8">
              <Button
                size="lg"
                variant="secondary"
                onClick={() => navigate("/create")}
                className="text-lg px-8 py-6 hover:scale-105 transition-all"
              >
                <UserPlus className="mr-2 h-5 w-5" />
                Create Election Now
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t mt-24 py-8">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>© 2025 VoteEasy - Secure Online Voting System</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
