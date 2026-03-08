import { useState } from 'react';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Progress } from '@/components/ui/progress';
import { Palette, Type, Smile, Layout, CheckCircle2, Edit, Sparkles } from 'lucide-react';
import { getDemoBrandProfile } from '@/lib/demo-data';
import { toast } from 'sonner';

function ConfidenceBadge({ value }: { value: number }) {
  const pct = Math.round(value * 100);
  const color = pct >= 90 ? 'text-emerald-500 bg-emerald-500/10' : pct >= 70 ? 'text-yellow-500 bg-yellow-500/10' : 'text-orange-500 bg-orange-500/10';
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${color}`}>
      {pct}% confidence
    </span>
  );
}

export default function BrandProfile() {
  const brand = getDemoBrandProfile();
  const [approved, setApproved] = useState(false);

  const handleApprove = () => {
    setApproved(true);
    toast.success('Brand profile approved!');
  };

  return (
    <AppLayout>
      <PageHeader
        title="Brand Profile"
        description="Auto-extracted brand identity from your storefront"
        actions={
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={approved}>
              <Edit className="mr-1.5 h-3.5 w-3.5" /> Edit
            </Button>
            <Button size="sm" onClick={handleApprove} disabled={approved}>
              {approved ? <><CheckCircle2 className="mr-1.5 h-3.5 w-3.5" /> Approved</> : <><Sparkles className="mr-1.5 h-3.5 w-3.5" /> Approve Profile</>}
            </Button>
          </div>
        }
      />

      {/* Brand Name & Overview */}
      <Card className="mb-6">
        <CardContent className="flex items-center gap-6 p-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#6C5CE7] to-[#00CEC9] text-white text-2xl font-bold">
            {brand.brand_name.charAt(0)}
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-semibold">{brand.brand_name}</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Layout: <span className="capitalize font-medium text-foreground">{brand.layout_density}</span> ·
              Imagery: <span className="font-medium text-foreground">{brand.imagery_style.substring(0, 50)}...</span>
            </p>
          </div>
          <div className="flex gap-4 text-center">
            {Object.entries(brand.confidence_scores).map(([key, val]) => (
              <div key={key} className="flex flex-col items-center">
                <div className="text-lg font-bold">{Math.round(val * 100)}%</div>
                <div className="text-[10px] text-muted-foreground capitalize">{key}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="colors" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="colors" className="gap-1.5"><Palette className="h-3.5 w-3.5" /> Colors</TabsTrigger>
          <TabsTrigger value="typography" className="gap-1.5"><Type className="h-3.5 w-3.5" /> Typography</TabsTrigger>
          <TabsTrigger value="tone" className="gap-1.5"><Smile className="h-3.5 w-3.5" /> Tone & Voice</TabsTrigger>
          <TabsTrigger value="layout" className="gap-1.5"><Layout className="h-3.5 w-3.5" /> Layout</TabsTrigger>
        </TabsList>

        {/* Colors Tab */}
        <TabsContent value="colors">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center justify-between">
                Color Palette
                <ConfidenceBadge value={brand.confidence_scores.colors} />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {brand.colors.map(color => (
                  <Tooltip key={color.hex}>
                    <TooltipTrigger asChild>
                      <div className="flex items-center gap-3 rounded-xl border p-3 transition-colors hover:border-primary/30 cursor-pointer">
                        <div
                          className="h-12 w-12 rounded-lg border shadow-sm shrink-0"
                          style={{ backgroundColor: color.hex }}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium capitalize">{color.role}</p>
                          <p className="text-xs font-mono text-muted-foreground">{color.hex}</p>
                          <p className="text-[10px] text-muted-foreground">{color.hsl}</p>
                        </div>
                        <ConfidenceBadge value={color.confidence} />
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>Click to copy: {color.hex}</TooltipContent>
                  </Tooltip>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Typography Tab */}
        <TabsContent value="typography">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center justify-between">
                Font Stacks
                <ConfidenceBadge value={brand.confidence_scores.typography} />
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {brand.typography.map(font => (
                <div key={font.role} className="rounded-xl border p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="text-sm font-medium capitalize">{font.role}</p>
                      <p className="text-xs text-muted-foreground">{font.font_family}, {font.fallback_stack}</p>
                    </div>
                    <ConfidenceBadge value={font.confidence} />
                  </div>
                  <div className="rounded-lg bg-muted/50 p-4">
                    <p style={{ fontFamily: font.font_family, fontWeight: font.weight }} className="text-2xl mb-1">
                      The quick brown fox jumps over the lazy dog
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Weight: {font.weight} {font.size_range ? `· Size range: ${font.size_range}` : ''}
                    </p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tone Tab */}
        <TabsContent value="tone">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center justify-between">
                Tone & Voice Profile
                <ConfidenceBadge value={brand.confidence_scores.tone} />
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="rounded-xl bg-muted/50 p-4">
                <p className="text-sm italic text-muted-foreground">"{brand.tone_profile.summary}"</p>
              </div>
              <div className="space-y-4">
                {[
                  { label: 'Formality', value: brand.tone_profile.formality, low: 'Casual', high: 'Formal' },
                  { label: 'Warmth', value: brand.tone_profile.warmth, low: 'Neutral', high: 'Warm' },
                  { label: 'Technicality', value: brand.tone_profile.technicality, low: 'Simple', high: 'Technical' },
                ].map(item => (
                  <div key={item.label}>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-muted-foreground">{item.low}</span>
                      <span className="font-medium">{item.label}: {item.value}%</span>
                      <span className="text-muted-foreground">{item.high}</span>
                    </div>
                    <Progress value={item.value} className="h-2" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Layout Tab */}
        <TabsContent value="layout">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center justify-between">
                  Spacing Scale
                  <ConfidenceBadge value={brand.spacing.confidence} />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground mb-3">Base unit: {brand.spacing.base_unit}px</p>
                <div className="space-y-2">
                  {brand.spacing.scale.map((val, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <span className="text-xs font-mono text-muted-foreground w-10">{val}px</span>
                      <div className="h-4 rounded bg-primary/20 transition-all" style={{ width: `${Math.min(val * 2, 100)}%` }} />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center justify-between">
                  Border Radius Scale
                  <ConfidenceBadge value={brand.border_radius.confidence} />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground mb-3">Base: {brand.border_radius.base}</p>
                <div className="flex flex-wrap gap-3">
                  {brand.border_radius.scale.map((radius, i) => (
                    <div key={i} className="flex flex-col items-center gap-1.5">
                      <div
                        className="h-12 w-12 border-2 border-primary/40 bg-primary/5"
                        style={{ borderRadius: radius }}
                      />
                      <span className="text-[10px] font-mono text-muted-foreground">{radius}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </AppLayout>
  );
}
