"use client";

import { useState, type FormEvent } from "react";
import ReactMarkdown from "react-markdown";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function Home() {
  const [loading, setLoading] = useState(false); //Loading state
  const [result, setResult] = useState<string | null>(null); //Result state

  //submit handler
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => { //Handle form submission
    e.preventDefault();
  
    //get formdata object and access the file using the input id "file"
    const formData = new FormData(e.currentTarget); //Get form data object
    const file = formData.get("file") as File; //Get file from form data
    //check if file is selected and is a PDF
    if (!file || file.size === 0) {
      alert("Please select a PDF");
      return;
    }
  
    setLoading(true); //Set loading state to true as analysis is going on
    setResult(null); //Set result state to null as it is not yet analyzed
  
    try {
      //send form data to the server
      const res = await fetch(
        "http://localhost:5678/webhook/study-analyze",
        {
          method: "POST",
          body: formData,
        }
      );
  
      const data = await res.json();
      setResult(data.notes ?? "No notes returned.");
    } catch (error) {
      console.error("Failed to analyze notes", error);
      setResult("Error: Failed to analyze notes.");
    } finally {
      setLoading(false);
    }
  };
  

  return (
    <main className="flex min-h-screen flex-col md:flex-row items-start justify-center gap-8 bg-background px-6 py-10">
      <form onSubmit={handleSubmit} className="w-full max-w-md space-y-4">
        <div className="text-2xl font-semibold">Upload your notes</div>

        <div className="grid w-full items-center gap-3">
          <Label htmlFor="file">PDF file</Label>
          <Input
            id="file"
            name="file"
            type="file"
            accept="application/pdf"
            required
          />
        </div>

        <Button
          className="w-full"
          variant="secondary"
          type="submit"
          disabled={loading}
        >
          {loading ? "Analyzing..." : "Analyze"}
        </Button>

        <div className="text-muted-foreground">Results</div>
      </form>

      <section className="mt-8 md:mt-0 w-full max-w-xl whitespace-pre-wrap rounded-lg border p-4 text-sm">
      <div className="text-muted-foreground">Results</div>
        {loading
          ? "Processing PDF..."
          : result ? <ReactMarkdown>{result}</ReactMarkdown> : "Results will appear here"}
      </section>
    </main>
  );
}
