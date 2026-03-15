import { useEffect, useState } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { Loader2, TrendingUp, Users, ArrowLeft, Trophy } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

const Results = () => {
  const { pollId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [poll, setPoll] = useState<any>(null);
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const adminToken = location.state?.adminToken;

  useEffect(() => {
    verifyAndLoadResults();
  }, [pollId, adminToken]);

  const verifyAndLoadResults = async () => {
    try {
      // Verify admin token
      const { data: pollData, error: pollError } = await supabase
        .from("polls")
        .select("*")
        .eq("id", pollId)
        .single();

      if (pollError) throw pollError;

      if (pollData.admin_token !== adminToken) {
        toast({
          title: "Unauthorized",
          description: "You don't have permission to view these results",
          variant: "destructive",
        });
        setIsAuthorized(false);
        setLoading(false);
        return;
      }

      setIsAuthorized(true);
      setPoll(pollData);

      // Load votes
      const { data: votesData, error: votesError } = await supabase
        .from("votes")
        .select("option_index")
        .eq("poll_id", pollId);

      if (votesError) throw votesError;

      // Calculate results - properly handle the options array
      const options = pollData.options as string[];
      const voteCounts: { [key: number]: number } = {};
      options.forEach((_: string, index: number) => {
        voteCounts[index] = 0;
      });

      votesData.forEach((vote: any) => {
        voteCounts[vote.option_index]++;
      });

      const chartData = options.map((option: string, index: number) => ({
        name: option,
        votes: voteCounts[index],
      }));

      setResults(chartData);
    } catch (error) {
      console.error("Error loading results:", error);
      toast({
        title: "Error",
        description: "Failed to load poll results",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Unauthorized Access</CardTitle>
            <CardDescription>
              You don't have permission to view these results
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  const totalVotes = results.reduce((sum, item) => sum + item.votes, 0);
  const COLORS = ['hsl(214, 95%, 50%)', 'hsl(142, 76%, 45%)', 'hsl(24, 95%, 53%)', 'hsl(291, 64%, 42%)', 'hsl(340, 82%, 52%)'];
  
  // Find winner
  const maxVotes = Math.max(...results.map(r => r.votes));
  const winners = results.filter(r => r.votes === maxVotes && maxVotes > 0);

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

      <div className="max-w-5xl mx-auto space-y-6 p-4 py-12">
        {/* Header Card */}
        <Card className="shadow-strong bg-gradient-to-r from-primary/5 to-accent/5">
          <CardHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-3 bg-primary/10 rounded-lg">
                <TrendingUp className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1">
                <CardTitle className="text-3xl font-bold">{poll?.title}</CardTitle>
                <CardDescription className="text-base mt-1 flex items-center gap-4">
                  <span className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    Total Votes: <strong>{totalVotes}</strong>
                  </span>
                </CardDescription>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Winner Card */}
        {totalVotes > 0 && winners.length > 0 && (
          <Card className="shadow-strong bg-gradient-to-r from-accent/10 to-primary/10 border-2 border-accent/30">
            <CardHeader>
              <div className="flex items-center justify-center gap-3 mb-2">
                <Trophy className="h-8 w-8 text-accent" />
                <CardTitle className="text-2xl">
                  {winners.length === 1 ? "Current Leader" : "Tied Leaders"}
                </CardTitle>
              </div>
              <div className="text-center space-y-2">
                {winners.map((winner, idx) => (
                  <div key={idx} className="text-xl font-bold">
                    {winner.name} - {winner.votes} votes ({((winner.votes / totalVotes) * 100).toFixed(1)}%)
                  </div>
                ))}
              </div>
            </CardHeader>
          </Card>
        )}

        {/* Chart Card */}
        <Card className="shadow-medium">
          <CardHeader>
            <CardTitle>Vote Distribution</CardTitle>
            <CardDescription>Visual breakdown of all votes</CardDescription>
          </CardHeader>
          <CardContent>
            {totalVotes > 0 ? (
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={results}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis 
                    dataKey="name" 
                    angle={-45} 
                    textAnchor="end" 
                    height={100}
                    interval={0}
                  />
                  <YAxis allowDecimals={false} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }}
                  />
                  <Bar dataKey="votes" radius={[8, 8, 0, 0]}>
                    {results.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <Users className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>No votes cast yet. Share the voting link to start collecting votes!</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Detailed Results Card */}
        <Card className="shadow-medium">
          <CardHeader>
            <CardTitle>Detailed Results</CardTitle>
            <CardDescription>Complete breakdown by candidate</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {results.map((result, index) => {
              const percentage = totalVotes > 0 ? (result.votes / totalVotes) * 100 : 0;
              const isWinner = result.votes === maxVotes && maxVotes > 0;
              return (
                <div 
                  key={index} 
                  className={`p-4 rounded-lg border-2 ${
                    isWinner ? 'border-accent/50 bg-accent/5' : 'border-border'
                  }`}
                >
                  <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-lg">{result.name}</span>
                      {isWinner && <Trophy className="h-5 w-5 text-accent" />}
                    </div>
                    <span className="text-muted-foreground font-medium">
                      {result.votes} votes ({percentage.toFixed(1)}%)
                    </span>
                  </div>
                  <div className="h-4 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${percentage}%`,
                        backgroundColor: COLORS[index % COLORS.length],
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Results;