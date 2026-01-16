import { useAuth } from '@/context/AuthContext';
import { useBrandingValues } from '@/context/BrandingContext';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { TorqeLogo } from '@/components/TorqeLogo';
import { Loader2, Shield, CheckCircle2, BarChart3, FileCheck, ArrowRight, Lock } from 'lucide-react';

// Microsoft logo SVG
const MicrosoftLogo = () => (
  <svg width="20" height="20" viewBox="0 0 21 21" xmlns="http://www.w3.org/2000/svg">
    <rect x="1" y="1" width="9" height="9" fill="#f25022"/>
    <rect x="11" y="1" width="9" height="9" fill="#7fba00"/>
    <rect x="1" y="11" width="9" height="9" fill="#00a4ef"/>
    <rect x="11" y="11" width="9" height="9" fill="#ffb900"/>
  </svg>
);

// Environment detection
const getEnvironment = () => {
  const hostname = window.location.hostname;
  if (hostname === 'localhost' || hostname === '127.0.0.1') return 'development';
  if (hostname.includes('dev') || hostname.includes('test')) return 'test';
  return 'production';
};

const APP_VERSION = '1.0.0';

export default function Login() {
  const { login, isLoading, error } = useAuth();
  const branding = useBrandingValues();
  const environment = getEnvironment();

  const handleMicrosoftLogin = async () => {
    await login();
  };

  const features = [
    { icon: FileCheck, text: 'Pre-submission validation' },
    { icon: BarChart3, text: 'Quality analytics' },
    { icon: Shield, text: 'CMS compliance' },
  ];

  return (
    <div className="min-h-screen flex bg-white">
      {/* Left Panel - Hero */}
      <div
        className="hidden lg:flex lg:w-[55%] relative overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${branding.primaryColor} 0%, ${branding.primaryColorDark} 100%)`,
        }}
      >
        {/* Abstract shapes */}
        <div className="absolute inset-0">
          <div className="absolute top-0 right-0 w-[800px] h-[800px] translate-x-1/3 -translate-y-1/3">
            <div className="absolute inset-0 bg-white/10 rounded-full" />
          </div>
          <div className="absolute bottom-0 left-0 w-[600px] h-[600px] -translate-x-1/3 translate-y-1/3">
            <div className="absolute inset-0 bg-black/10 rounded-full" />
          </div>
          {/* Grid pattern */}
          <div
            className="absolute inset-0 opacity-[0.05]"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 0h40v40H0V0zm1 1v38h38V1H1z' fill='%23fff' fill-opacity='1'/%3E%3C/svg%3E")`,
            }}
          />
        </div>

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/15 backdrop-blur-sm rounded-xl flex items-center justify-center">
              <TorqeLogo size={32} variant="white" className="text-orange-600" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">{branding.appName}</h1>
              <p className="text-white/60 text-xs">{branding.appTagline}</p>
            </div>
          </div>

          {/* Hero Text */}
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/50 mb-4">
              {branding.stateName} Medicaid
            </p>
            <h2 className="text-5xl font-bold text-white leading-[1.1] mb-6">
              T-MSIS data quality,
              <br />
              <span className="text-white/70">simplified.</span>
            </h2>
            <p className="text-lg text-white/60 leading-relaxed mb-10">
              Validate submissions before they reach CMS.
              <br />
              Catch issues early. Submit with confidence.
            </p>

            {/* Feature pills */}
            <div className="flex flex-wrap gap-3">
              {features.map((feature) => (
                <div
                  key={feature.text}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/10 border border-white/20 backdrop-blur-sm"
                >
                  <feature.icon className="w-4 h-4 text-white/80" />
                  <span className="text-sm text-white/90 font-medium">{feature.text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div className="text-white/50 text-sm">
            <p>{branding.agencyName}</p>
            <p className="text-white/30 text-xs mt-1">{branding.footerText}</p>
          </div>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-slate-50/50">
        {/* Environment Badge */}
        {environment !== 'production' && (
          <div className="absolute top-6 right-6">
            <Badge
              variant="outline"
              className={`text-xs font-medium ${
                environment === 'development'
                  ? 'bg-amber-50 text-amber-600 border-amber-200'
                  : 'bg-blue-50 text-blue-600 border-blue-200'
              }`}
            >
              {environment === 'development' ? 'Development' : 'Test'}
            </Badge>
          </div>
        )}

        <div className="w-full max-w-[400px]">
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-10">
            <div className="flex justify-center mb-4">
              <TorqeLogo size={64} color={branding.primaryColor} />
            </div>
            <h1 className="text-2xl font-bold text-slate-800">{branding.appName}</h1>
            <p className="text-slate-500 text-sm mt-1">{branding.appTagline}</p>
          </div>

          {/* Login Card */}
          <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 p-8">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-slate-800">Welcome back</h2>
              <p className="text-slate-500 mt-2">Sign in to continue to {branding.appName}</p>
            </div>

            {error && (
              <Alert variant="destructive" className="mb-6">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {/* Microsoft SSO Button */}
            <Button
              onClick={handleMicrosoftLogin}
              disabled={isLoading}
              className="w-full h-14 font-semibold text-white rounded-xl transition-all hover:shadow-lg active:scale-[0.99] group"
              style={{
                background: `linear-gradient(135deg, ${branding.primaryColor}, ${branding.primaryColorDark})`,
              }}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-3 h-5 w-5 animate-spin" />
                  Connecting...
                </>
              ) : (
                <>
                  <div className="bg-white rounded p-1 mr-3">
                    <MicrosoftLogo />
                  </div>
                  <span>Continue with Microsoft</span>
                  <ArrowRight className="w-4 h-4 ml-2 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                </>
              )}
            </Button>

            <div className="flex items-center justify-center gap-2 mt-4 text-slate-400">
              <Lock className="w-3.5 h-3.5" />
              <span className="text-xs">Secured by Azure Active Directory</span>
            </div>

            {/* Divider */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-100"></div>
              </div>
            </div>

            {/* Security badges */}
            <div className="flex flex-wrap justify-center gap-2">
              {['Enterprise SSO', 'RBAC', 'MFA'].map((text) => (
                <div
                  key={text}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-100"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  <span className="text-xs font-medium text-emerald-700">{text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div className="mt-8 text-center space-y-3">
            <p className="text-xs text-slate-400">
              By continuing, you agree to our{' '}
              <a href="#" className="text-slate-600 hover:underline">Terms</a>
              {' '}and{' '}
              <a href="#" className="text-slate-600 hover:underline">Privacy Policy</a>
            </p>
            <p className="text-xs text-slate-400">
              Need help?{' '}
              <a href={`mailto:${branding.supportEmail}`} className="text-slate-600 hover:underline">
                Contact support
              </a>
            </p>
            <p className="text-[10px] text-slate-300 pt-2">v{APP_VERSION}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
