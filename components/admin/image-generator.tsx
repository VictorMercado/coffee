"use client"

import { useState } from "react"
import { useMutation } from "@tanstack/react-query"
import { Loader2, Sparkles } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { generateMenuItemImage } from "@/lib/client/api/menu-items"

interface ImageGeneratorProps {
  name: string
  description: string
  category?: string
  ingredients: string[]
  disabled?: boolean
  onGenerated: (file: File) => void
}

export function ImageGenerator({
  name,
  description,
  category,
  ingredients,
  disabled,
  onGenerated,
}: ImageGeneratorProps) {
  const [instructions, setInstructions] = useState("")

  const generateMutation = useMutation({
    mutationFn: generateMenuItemImage,
    onSuccess: onGenerated,
    onError: (error: Error) => toast.error(error.message),
  })

  const hasName = name.trim().length > 0

  return (
    <div className="space-y-3">
      <div>
        <Label htmlFor="imageInstructions" className="font-mono text-xs text-primary">
          EXTRA DIRECTION (OPTIONAL)
        </Label>
        <Textarea
          id="imageInstructions"
          value={instructions}
          onChange={(e) => setInstructions(e.target.value)}
          maxLength={500}
          rows={3}
          placeholder="e.g. tall clear glass, star-shaped foam art"
          className="mt-1 border-border font-mono text-foreground"
        />
      </div>
      <Button
        type="button"
        disabled={!hasName || disabled || generateMutation.isPending}
        onClick={() =>
          generateMutation.mutate({ name, description, category, ingredients, instructions })
        }
        className="bg-primary font-mono text-background hover:bg-primary/80"
      >
        {generateMutation.isPending ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Sparkles className="mr-2 h-4 w-4" />
        )}
        {generateMutation.isPending ? "GENERATING..." : "GENERATE IMAGE"}
      </Button>
      <p className="font-mono text-xs text-muted-foreground">
        {hasName
          ? "Uses the name, description, category and ingredients on this form."
          : "Enter a name first."}
      </p>
    </div>
  )
}
