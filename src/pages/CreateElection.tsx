import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { Plus, X, Vote, ArrowLeft } from "lucide-react";
import { v4 as uuidv4 } from "uuid";

const CreateElection = () => {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [candidates, setCandidates] = useState(["", ""]);
  const [isCreating, setIsCreating] = useState(false);

  const addCandidate = () => {
    setCandidates([...candidates, ""]);
  };

  const removeCandidate = (index: number) => {
    if (candidates.length > 2) {
      setCandidates(candidates.filter((_, i) => i !== index));
    }
  };

  const updateCandidate = (index: number, value: string) => {
    const newCandidates = [...candidates];
    newCandidates[index] = value;
    setCandidates(newCandidates);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim()) {
      toast({
        title: "Error",
        description: "Please enter an election title",
        variant: "destructive",
      });
      return;
    }

    const validCandidates = candidates.filter(c => c.trim());
    if (validCandidates.length < 2) {
      toast({
        title: "Error",
        description: "Please enter at least 2 candidates",
        variant: "destructive",
      });
      return;
    }

    setIsCreating(true);

    try {
      const adminToken = uuidv4();
      
      const { data, error } = await supabase
        .from("polls")
        .insert({
          title: title.trim(),
          options: validCandidates,
          admin_token: adminToken,
        })
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Success!",
        description: "Your election has been created",
      });

      navigate(`/election/${data.id}/share`, { state: { adminToken } });
    } catch (error) {
      console.error("Error creating election:", error);
      toast({
        title: "Error",
        description: "Failed to create election. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsCreating(false);
    }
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
        <Card className="w-full max-w-3xl shadow-strong">
          <CardHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-3 bg-primary/10 rounded-lg">
                <Vote className="h-6 w-6 text-primary" />
              </div>
              <div>
                <CardTitle className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                  Create New Election
                </CardTitle>
                <CardDescription className="text-base mt-1">
                  Set up your election and add candidates
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Election Title */}
              <div className="space-y-2">
                <Label htmlFor="title" className="text-base font-semibold">Election Name *</Label>
                <Input
                  id="title"
                  placeholder="e.g., Student Council President 2025"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="text-lg"
                />
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description" className="text-base font-semibold">
                  Description <span className="text-muted-foreground font-normal">(Optional)</span>
                </Label>
                <Textarea
                  id="description"
                  placeholder="Add any additional information about this election..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                />
              </div>

              {/* Candidates */}
              <div className="space-y-4">
                <Label className="text-base font-semibold">Candidates *</Label>
                <p className="text-sm text-muted-foreground">Add at least 2 candidates</p>
                {candidates.map((candidate, index) => (
                  <div key={index} className="flex gap-2">
                    <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-muted text-sm font-semibold">
                      {index + 1}
                    </div>
                    <Input
                      placeholder={`Candidate ${index + 1} name`}
                      value={candidate}
                      onChange={(e) => updateCandidate(index, e.target.value)}
                      className="flex-1"
                    />
                    {candidates.length > 2 && (
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => removeCandidate(index)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  onClick={addCandidate}
                  className="w-full"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Another Candidate
                </Button>
              </div>

              {/* Submit Button */}
              <div className="pt-4">
                <Button
                  type="submit"
                  className="w-full"
                  size="lg"
                  disabled={isCreating}
                >
                  {isCreating ? "Creating Election..." : "Create Election"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CreateElection;
