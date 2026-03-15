import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { CheckCircle2, Loader2, Vote as VoteIcon, Users } from "lucide-react";

const Vote = () => {
  const { pollId } = useParams();
  const navigate = useNavigate();
  const [poll, setPoll] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState(false);
  const [hasVoted, setHasVoted] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  useEffect(() => {
    loadPoll();
    checkIfVoted();
  }, [pollId]);

  const loadPoll = async () => {
    try {
      const { data, error } = await supabase
        .from("polls")
        .select("*")
        .eq("id", pollId)
        .single();

      if (error) throw error;
      // Type cast the options to string array
      setPoll({ ...data, options: data.options as string[] });
    } catch (error) {
      console.error("Error loading poll:", error);
      toast({
        title: "Error",
        description: "Failed to load poll",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const checkIfVoted = async () => {
    const voterIdentifier = getVoterIdentifier();
    const { data } = await supabase
      .from("votes")
      .select("id")
      .eq("poll_id", pollId)
      .eq("voter_identifier", voterIdentifier)
      .single();

    if (data) {
      setHasVoted(true);
    }
  };

  const getVoterIdentifier = () => {
    let identifier = localStorage.getItem("voter_id");
    if (!identifier) {
      identifier = `voter_${Date.now()}_${Math.random()}`;
      localStorage.setItem("voter_id", identifier);
    }
    return identifier;
  };

  const handleVote = async (optionIndex: number) => {
    if (hasVoted) return;
    
    setVoting(true);
    setSelectedOption(optionIndex);

    try {
      const voterIdentifier = getVoterIdentifier();
      
      const { error } = await supabase.from("votes").insert({
        poll_id: pollId,
        option_index: optionIndex,
        voter_identifier: voterIdentifier,
      });

      if (error) {
        if (error.code === "23505") {
          toast({
            title: "Already Voted",
            description: "You have already voted on this poll",
            variant: "destructive",
          });
          setHasVoted(true);
        } else {
          throw error;
        }
      } else {
        setHasVoted(true);
        toast({
          title: "Vote Recorded!",
          description: "Thank you for voting",
        });
      }
    } catch (error) {
      console.error("Error voting:", error);
      toast({
        title: "Error",
        description: "Failed to record vote",
        variant: "destructive",
      });
      setSelectedOption(null);
    } finally {
      setVoting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!poll) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Poll Not Found</CardTitle>
            <CardDescription>This poll doesn't exist or has been deleted</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5">
      {/* Navigation */}
      <nav className="border-b bg-background/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <VoteIcon className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-bold">VoteEasy</h1>
          </div>
          <Button variant="ghost" onClick={() => navigate("/")}>Home</Button>
        </div>
      </nav>

      <div className="flex items-center justify-center p-4 py-12">
        <Card className="w-full max-w-3xl shadow-strong">
          <CardHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-3 bg-primary/10 rounded-lg">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1">
                <CardTitle className="text-3xl font-bold">{poll.title}</CardTitle>
                <CardDescription className="text-base mt-1">
                  {hasVoted ? "✅ Thank you for voting!" : "Cast your vote by selecting a candidate below"}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {!hasVoted && (
              <div className="mb-4 p-3 bg-primary/5 rounded-lg border border-primary/20">
                <p className="text-sm text-muted-foreground">
                  <strong>Note:</strong> You can only vote once. Choose carefully!
                </p>
              </div>
            )}

            {poll.options.map((option: string, index: number) => (
              <div
                key={index}
                className={`relative overflow-hidden rounded-lg border-2 transition-all ${
                  hasVoted && selectedOption === index
                    ? "border-accent bg-accent/5"
                    : "border-border hover:border-primary/50"
                }`}
              >
                <Button
                  onClick={() => handleVote(index)}
                  disabled={hasVoted || voting}
                  variant="ghost"
                  className="w-full h-auto p-5 text-left justify-between hover:bg-transparent"
                >
                  <div className="flex items-center gap-4 flex-1">
                    <div className="flex items-center justify-center w-12 h-12 rounded-full bg-muted font-bold text-lg">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <span className="text-lg font-medium">{option}</span>
                    </div>
                  </div>
                  {hasVoted && selectedOption === index && (
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-accent">Your Vote</span>
                      <CheckCircle2 className="h-6 w-6 text-accent" />
                    </div>
                  )}
                </Button>
              </div>
            ))}

            {hasVoted && (
              <div className="mt-8 p-6 bg-gradient-to-r from-accent/10 to-primary/10 rounded-xl text-center border-2 border-accent/20">
                <CheckCircle2 className="h-16 w-16 text-accent mx-auto mb-3" />
                <h3 className="text-2xl font-bold mb-2">Vote Recorded Successfully!</h3>
                <p className="text-muted-foreground mb-4">
                  Your vote has been securely recorded. Results are private and only visible to the election organizer.
                </p>
                <div className="flex gap-2 justify-center">
                  <Button variant="outline" onClick={() => navigate("/")}>
                    Go to Home
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Vote;