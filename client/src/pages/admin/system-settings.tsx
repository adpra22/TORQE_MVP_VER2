import { useState, useRef } from "react";
import { Link } from "wouter";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { useBranding } from "@/context/BrandingContext";
import {
  ChevronLeft,
  Save,
  RotateCcw,
  Loader2,
  Palette,
  Image,
  Type,
  Building2,
  Settings,
  Info,
  Upload,
  X,
  Eye,
  RefreshCw,
} from "lucide-react";

export default function SystemSettings() {
  const { toast } = useToast();
  const { branding, updateBranding, resetBranding, saveBranding, hasChanges, isLoading } = useBranding();
  const [isSaving, setIsSaving] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const iconInputRef = useRef<HTMLInputElement>(null);
  const faviconInputRef = useRef<HTMLInputElement>(null);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await saveBranding();
      toast({
        title: "Settings saved",
        description: "Branding settings have been updated successfully. Refresh to see all changes.",
      });
    } catch (error) {
      toast({
        title: "Error saving",
        description: "Could not save settings. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDiscard = () => {
    resetBranding();
    toast({
      title: "Changes discarded",
      description: "Settings reverted to last saved state.",
    });
  };

  const handleImageUpload = (
    event: React.ChangeEvent<HTMLInputElement>,
    field: "logoLight" | "logoDark" | "logoIcon" | "favicon"
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast({
        title: "Invalid file",
        description: "Please select an image file.",
        variant: "destructive",
      });
      return;
    }

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please select an image under 2MB.",
        variant: "destructive",
      });
      return;
    }

    // Convert to base64
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      updateBranding({ [field]: base64 });
    };
    reader.readAsDataURL(file);
  };

  const clearImage = (field: "logoLight" | "logoDark" | "logoIcon" | "favicon") => {
    updateBranding({ [field]: "" });
  };

  const handleResetToDefaults = () => {
    if (confirm("Are you sure you want to reset all branding to defaults? This cannot be undone.")) {
      localStorage.removeItem("torqe_branding_settings");
      window.location.reload();
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
            <Link href="/admin" className="hover:text-foreground">Admin</Link>
            <ChevronLeft className="h-4 w-4 rotate-180" />
            <span className="text-foreground">System Settings</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">System Settings</h1>
          <p className="text-muted-foreground mt-1">
            Customize branding, colors, and white-label settings for your deployment.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setPreviewMode(!previewMode)}>
            <Eye className="h-4 w-4 mr-2" />
            {previewMode ? "Exit Preview" : "Preview"}
          </Button>
          {hasChanges && (
            <Button variant="outline" onClick={handleDiscard} disabled={isSaving}>
              <RotateCcw className="h-4 w-4 mr-2" />
              Discard
            </Button>
          )}
          <Button onClick={handleSave} disabled={!hasChanges || isSaving}>
            {isSaving ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            Save Changes
          </Button>
        </div>
      </div>

      {hasChanges && (
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-center gap-3">
          <Info className="h-5 w-5 text-amber-600" />
          <span className="text-sm text-amber-800">You have unsaved changes. Some changes require a page refresh to take full effect.</span>
        </div>
      )}

      {/* Preview Banner */}
      {previewMode && (
        <Card className="border-2 border-dashed">
          <CardContent className="p-6">
            <div className="flex items-center gap-4 mb-4">
              {branding.logoLight ? (
                <img src={branding.logoLight} alt="Logo" className="h-10 object-contain" />
              ) : (
                <div className="h-10 w-10 rounded-lg flex items-center justify-center text-white font-bold text-lg" style={{ backgroundColor: branding.primaryColor }}>
                  {branding.appName.charAt(0)}
                </div>
              )}
              <div>
                <h2 className="text-xl font-bold" style={{ color: branding.primaryColor }}>{branding.appName}</h2>
                <p className="text-sm text-muted-foreground">{branding.appTagline}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <div className="h-8 w-24 rounded" style={{ backgroundColor: branding.primaryColor }} />
              <div className="h-8 w-24 rounded" style={{ backgroundColor: branding.primaryColorLight }} />
              <div className="h-8 w-24 rounded" style={{ backgroundColor: branding.primaryColorDark }} />
              <div className="h-8 w-24 rounded" style={{ backgroundColor: branding.accentColor }} />
            </div>
            <p className="text-xs text-muted-foreground mt-4">{branding.footerText} | {branding.copyrightText}</p>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="identity" className="space-y-6">
        <TabsList>
          <TabsTrigger value="identity" className="gap-2">
            <Type className="h-4 w-4" />
            Identity
          </TabsTrigger>
          <TabsTrigger value="logos" className="gap-2">
            <Image className="h-4 w-4" />
            Logos
          </TabsTrigger>
          <TabsTrigger value="colors" className="gap-2">
            <Palette className="h-4 w-4" />
            Colors
          </TabsTrigger>
          <TabsTrigger value="organization" className="gap-2">
            <Building2 className="h-4 w-4" />
            Organization
          </TabsTrigger>
          <TabsTrigger value="advanced" className="gap-2">
            <Settings className="h-4 w-4" />
            Advanced
          </TabsTrigger>
        </TabsList>

        {/* Identity Tab */}
        <TabsContent value="identity" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Type className="h-5 w-5" />
                  Application Name
                </CardTitle>
                <CardDescription>The name displayed throughout the application</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>App Name</Label>
                  <Input
                    value={branding.appName}
                    onChange={(e) => updateBranding({ appName: e.target.value })}
                    placeholder="TorQE"
                  />
                  <p className="text-xs text-muted-foreground">Appears in header, browser tab, and throughout the UI</p>
                </div>

                <div className="space-y-2">
                  <Label>Tagline</Label>
                  <Input
                    value={branding.appTagline}
                    onChange={(e) => updateBranding({ appTagline: e.target.value })}
                    placeholder="T-MSIS Outcome Review & Quality Engine"
                  />
                  <p className="text-xs text-muted-foreground">Short description shown on login page</p>
                </div>

                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea
                    value={branding.appDescription}
                    onChange={(e) => updateBranding({ appDescription: e.target.value })}
                    placeholder="Platform description..."
                    rows={3}
                  />
                  <p className="text-xs text-muted-foreground">Longer description for login and help pages</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Info className="h-5 w-5" />
                  Help & Support
                </CardTitle>
                <CardDescription>Customize help page content and support information</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Help Page Title</Label>
                  <Input
                    value={branding.helpTitle}
                    onChange={(e) => updateBranding({ helpTitle: e.target.value })}
                    placeholder="Help & Documentation"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Help Introduction</Label>
                  <Textarea
                    value={branding.helpIntro}
                    onChange={(e) => updateBranding({ helpIntro: e.target.value })}
                    placeholder="Welcome to the help center..."
                    rows={3}
                  />
                </div>

                <Separator />

                <div className="space-y-2">
                  <Label>Support Email</Label>
                  <Input
                    type="email"
                    value={branding.supportEmail}
                    onChange={(e) => updateBranding({ supportEmail: e.target.value })}
                    placeholder="support@example.gov"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Support Phone</Label>
                  <Input
                    value={branding.supportPhone}
                    onChange={(e) => updateBranding({ supportPhone: e.target.value })}
                    placeholder="(555) 123-4567"
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Logos Tab */}
        <TabsContent value="logos" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Primary Logo</CardTitle>
                <CardDescription>Main logo displayed in sidebar and header (recommended: 200x50px, PNG/SVG)</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="border-2 border-dashed rounded-lg p-6 text-center">
                  {branding.logoLight ? (
                    <div className="space-y-4">
                      <img
                        src={branding.logoLight}
                        alt="Logo preview"
                        className="max-h-16 mx-auto object-contain"
                      />
                      <Button variant="outline" size="sm" onClick={() => clearImage("logoLight")}>
                        <X className="h-4 w-4 mr-2" />
                        Remove
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="h-16 w-16 mx-auto rounded-lg bg-muted flex items-center justify-center">
                        <Image className="h-8 w-8 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground mb-2">No logo uploaded</p>
                        <p className="text-xs text-muted-foreground">App name will be displayed instead</p>
                      </div>
                    </div>
                  )}
                </div>
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleImageUpload(e, "logoLight")}
                />
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => logoInputRef.current?.click()}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Upload Logo
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>App Icon</CardTitle>
                <CardDescription>Small icon for collapsed sidebar and mobile (recommended: 48x48px, PNG/SVG)</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="border-2 border-dashed rounded-lg p-6 text-center">
                  {branding.logoIcon ? (
                    <div className="space-y-4">
                      <img
                        src={branding.logoIcon}
                        alt="Icon preview"
                        className="h-12 w-12 mx-auto object-contain"
                      />
                      <Button variant="outline" size="sm" onClick={() => clearImage("logoIcon")}>
                        <X className="h-4 w-4 mr-2" />
                        Remove
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div
                        className="h-12 w-12 mx-auto rounded-lg flex items-center justify-center text-white font-bold text-xl"
                        style={{ backgroundColor: branding.primaryColor }}
                      >
                        {branding.appName.charAt(0)}
                      </div>
                      <p className="text-xs text-muted-foreground">Using first letter of app name</p>
                    </div>
                  )}
                </div>
                <input
                  ref={iconInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleImageUpload(e, "logoIcon")}
                />
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => iconInputRef.current?.click()}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Upload Icon
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Favicon</CardTitle>
                <CardDescription>Browser tab icon (recommended: 32x32px, ICO/PNG)</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="border-2 border-dashed rounded-lg p-6 text-center">
                  {branding.favicon ? (
                    <div className="space-y-4">
                      <img
                        src={branding.favicon}
                        alt="Favicon preview"
                        className="h-8 w-8 mx-auto object-contain"
                      />
                      <Button variant="outline" size="sm" onClick={() => clearImage("favicon")}>
                        <X className="h-4 w-4 mr-2" />
                        Remove
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="h-8 w-8 mx-auto rounded bg-muted flex items-center justify-center">
                        <span className="text-xs font-bold text-muted-foreground">{branding.appName.charAt(0)}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">Using default favicon</p>
                    </div>
                  )}
                </div>
                <input
                  ref={faviconInputRef}
                  type="file"
                  accept="image/*,.ico"
                  className="hidden"
                  onChange={(e) => handleImageUpload(e, "favicon")}
                />
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => faviconInputRef.current?.click()}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Upload Favicon
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Colors Tab */}
        <TabsContent value="colors" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="h-5 w-5" />
                Brand Colors
              </CardTitle>
              <CardDescription>Customize the color scheme used throughout the application</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="space-y-3">
                  <Label>Primary Color</Label>
                  <div className="flex gap-2">
                    <div
                      className="h-10 w-10 rounded-lg border cursor-pointer"
                      style={{ backgroundColor: branding.primaryColor }}
                      onClick={() => document.getElementById("primaryColor")?.click()}
                    />
                    <Input
                      id="primaryColorText"
                      value={branding.primaryColor}
                      onChange={(e) => updateBranding({ primaryColor: e.target.value })}
                      placeholder="#ea580c"
                      className="font-mono"
                    />
                  </div>
                  <input
                    id="primaryColor"
                    type="color"
                    value={branding.primaryColor}
                    onChange={(e) => updateBranding({ primaryColor: e.target.value })}
                    className="sr-only"
                  />
                  <p className="text-xs text-muted-foreground">Main brand color for buttons, links, accents</p>
                </div>

                <div className="space-y-3">
                  <Label>Primary Light</Label>
                  <div className="flex gap-2">
                    <div
                      className="h-10 w-10 rounded-lg border cursor-pointer"
                      style={{ backgroundColor: branding.primaryColorLight }}
                      onClick={() => document.getElementById("primaryColorLight")?.click()}
                    />
                    <Input
                      value={branding.primaryColorLight}
                      onChange={(e) => updateBranding({ primaryColorLight: e.target.value })}
                      placeholder="#fed7aa"
                      className="font-mono"
                    />
                  </div>
                  <input
                    id="primaryColorLight"
                    type="color"
                    value={branding.primaryColorLight}
                    onChange={(e) => updateBranding({ primaryColorLight: e.target.value })}
                    className="sr-only"
                  />
                  <p className="text-xs text-muted-foreground">Lighter variant for backgrounds, hover states</p>
                </div>

                <div className="space-y-3">
                  <Label>Primary Dark</Label>
                  <div className="flex gap-2">
                    <div
                      className="h-10 w-10 rounded-lg border cursor-pointer"
                      style={{ backgroundColor: branding.primaryColorDark }}
                      onClick={() => document.getElementById("primaryColorDark")?.click()}
                    />
                    <Input
                      value={branding.primaryColorDark}
                      onChange={(e) => updateBranding({ primaryColorDark: e.target.value })}
                      placeholder="#9a3412"
                      className="font-mono"
                    />
                  </div>
                  <input
                    id="primaryColorDark"
                    type="color"
                    value={branding.primaryColorDark}
                    onChange={(e) => updateBranding({ primaryColorDark: e.target.value })}
                    className="sr-only"
                  />
                  <p className="text-xs text-muted-foreground">Darker variant for emphasis, borders</p>
                </div>

                <div className="space-y-3">
                  <Label>Accent Color</Label>
                  <div className="flex gap-2">
                    <div
                      className="h-10 w-10 rounded-lg border cursor-pointer"
                      style={{ backgroundColor: branding.accentColor }}
                      onClick={() => document.getElementById("accentColor")?.click()}
                    />
                    <Input
                      value={branding.accentColor}
                      onChange={(e) => updateBranding({ accentColor: e.target.value })}
                      placeholder="#2563eb"
                      className="font-mono"
                    />
                  </div>
                  <input
                    id="accentColor"
                    type="color"
                    value={branding.accentColor}
                    onChange={(e) => updateBranding({ accentColor: e.target.value })}
                    className="sr-only"
                  />
                  <p className="text-xs text-muted-foreground">Secondary color for links, highlights</p>
                </div>
              </div>

              <Separator className="my-6" />

              <div>
                <Label className="mb-3 block">Color Preview</Label>
                <div className="p-4 border rounded-lg space-y-3">
                  <div className="flex gap-3 flex-wrap">
                    <Button style={{ backgroundColor: branding.primaryColor, borderColor: branding.primaryColor }}>
                      Primary Button
                    </Button>
                    <Button variant="outline" style={{ borderColor: branding.primaryColor, color: branding.primaryColor }}>
                      Outline Button
                    </Button>
                    <Badge style={{ backgroundColor: branding.primaryColorLight, color: branding.primaryColorDark }}>
                      Badge
                    </Badge>
                  </div>
                  <div className="flex gap-3">
                    <div className="px-3 py-2 rounded text-sm" style={{ backgroundColor: branding.primaryColorLight }}>
                      Light Background
                    </div>
                    <a href="#" className="text-sm underline" style={{ color: branding.accentColor }}>
                      Accent Link
                    </a>
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter className="border-t pt-4 bg-muted/30">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Info className="h-4 w-4" />
                Note: Some color changes require a page refresh to take full effect.
              </div>
            </CardFooter>
          </Card>
        </TabsContent>

        {/* Organization Tab */}
        <TabsContent value="organization" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="h-5 w-5" />
                  State & Agency
                </CardTitle>
                <CardDescription>Configure state and agency branding</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>State Code</Label>
                    <Input
                      value={branding.stateCode}
                      onChange={(e) => updateBranding({ stateCode: e.target.value.toUpperCase().slice(0, 2) })}
                      placeholder="NC"
                      maxLength={2}
                      className="font-mono"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>State Name</Label>
                    <Input
                      value={branding.stateName}
                      onChange={(e) => updateBranding({ stateName: e.target.value })}
                      placeholder="North Carolina"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Agency Name</Label>
                  <Input
                    value={branding.agencyName}
                    onChange={(e) => updateBranding({ agencyName: e.target.value })}
                    placeholder="Department of Health and Human Services"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Agency Abbreviation</Label>
                  <Input
                    value={branding.agencyAbbreviation}
                    onChange={(e) => updateBranding({ agencyAbbreviation: e.target.value })}
                    placeholder="DHHS"
                    className="w-32"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Footer & Legal</CardTitle>
                <CardDescription>Customize footer text and copyright information</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Footer Text</Label>
                  <Input
                    value={branding.footerText}
                    onChange={(e) => updateBranding({ footerText: e.target.value })}
                    placeholder="T-MSIS Data Quality Management Platform"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Copyright Text</Label>
                  <Input
                    value={branding.copyrightText}
                    onChange={(e) => updateBranding({ copyrightText: e.target.value })}
                    placeholder="© 2025 All rights reserved."
                  />
                </div>

                <Separator />

                <div className="p-3 bg-muted/50 rounded-lg">
                  <p className="text-xs text-muted-foreground">Preview:</p>
                  <p className="text-sm mt-1">{branding.footerText}</p>
                  <p className="text-xs text-muted-foreground mt-1">{branding.copyrightText}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Advanced Tab */}
        <TabsContent value="advanced" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Advanced Settings
              </CardTitle>
              <CardDescription>Additional configuration options</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Show "Powered By" Badge</Label>
                  <p className="text-sm text-muted-foreground">Display a small "Powered by" badge in the footer</p>
                </div>
                <Switch
                  checked={branding.showPoweredBy}
                  onCheckedChange={(checked) => updateBranding({ showPoweredBy: checked })}
                />
              </div>

              <Separator />

              <div className="space-y-4">
                <div>
                  <Label>Reset to Defaults</Label>
                  <p className="text-sm text-muted-foreground mb-3">
                    Reset all branding settings to their default values. This action cannot be undone.
                  </p>
                  <Button variant="outline" onClick={handleResetToDefaults}>
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Reset All Settings
                  </Button>
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <Label>Export Configuration</Label>
                <p className="text-sm text-muted-foreground mb-3">
                  Download current branding settings as JSON for backup or migration.
                </p>
                <Button
                  variant="outline"
                  onClick={() => {
                    const blob = new Blob([JSON.stringify(branding, null, 2)], { type: "application/json" });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = "branding-settings.json";
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                >
                  Export JSON
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Sources for inspiration */}
      <div className="text-xs text-muted-foreground mt-8">
        White-label UI patterns inspired by industry standards from Microsoft Power BI, HubSpot, and Shopify theme systems.
      </div>
    </div>
  );
}
