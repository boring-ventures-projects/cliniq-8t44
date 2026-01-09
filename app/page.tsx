import Globe from "@/components/Globe";
import { Button } from "@/components/ui/button";
import { ArrowRight, Globe as GlobeIcon, Sparkles, Zap, LogIn, UserPlus } from "lucide-react";
import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-black text-white overflow-hidden">
      <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]"></div>

      <nav className="relative z-10 flex items-center justify-between p-6 lg:px-12">
        <div className="flex items-center gap-2">
          <GlobeIcon className="h-8 w-8 text-blue-500" />
          <span className="text-xl font-bold">Boring Ventures AI</span>
        </div>
        <div className="hidden md:flex items-center gap-6">
          <a href="#features" className="hover:text-blue-400 transition-colors">Características</a>
          <a href="#about" className="hover:text-blue-400 transition-colors">Nosotros</a>
          <a href="#contact" className="hover:text-blue-400 transition-colors">Contacto</a>
          <Link href="/auth/login">
            <Button variant="outline" className="border-blue-500 text-blue-400 hover:bg-blue-500 hover:text-white">
              <LogIn className="mr-2 h-4 w-4" />
              Iniciar Sesión
            </Button>
          </Link>
          <Link href="/auth/sign-up">
            <Button className="bg-blue-500 hover:bg-blue-600 text-white">
              <UserPlus className="mr-2 h-4 w-4" />
              Registrarse
            </Button>
          </Link>
        </div>
      </nav>

      <main className="relative z-10">
        <section className="container mx-auto px-6 lg:px-12 py-20 grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 rounded-full px-4 py-2">
              <Sparkles className="h-4 w-4 text-blue-400" />
              <span className="text-sm text-blue-400">Transformando el Futuro con IA</span>
            </div>

            <h1 className="text-5xl lg:text-7xl font-bold leading-tight">
              Boring Ventures
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400"> AI</span>
            </h1>

            <p className="text-lg text-gray-400 max-w-lg">
              Soluciones innovadoras de inteligencia artificial para transformar tu negocio.
              Automatización inteligente y análisis avanzado al alcance de tu empresa.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/auth/sign-up">
                <Button size="lg" className="bg-blue-500 hover:bg-blue-600 text-white w-full sm:w-auto">
                  Comenzar Gratis
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/auth/login">
                <Button size="lg" variant="outline" className="border-gray-600 hover:bg-gray-800 w-full sm:w-auto">
                  Acceder al Sistema
                </Button>
              </Link>
            </div>

            <div className="flex items-center gap-8 pt-8">
              <div className="space-y-1">
                <p className="text-3xl font-bold">500+</p>
                <p className="text-sm text-gray-400">Clientes</p>
              </div>
              <div className="space-y-1">
                <p className="text-3xl font-bold">50+</p>
                <p className="text-sm text-gray-400">Modelos IA</p>
              </div>
              <div className="space-y-1">
                <p className="text-3xl font-bold">99.9%</p>
                <p className="text-sm text-gray-400">Precisión</p>
              </div>
            </div>

            {/* Clinic Access Section */}
            <div className="mt-12 p-6 bg-gray-800/30 border border-blue-500/20 rounded-xl backdrop-blur-sm">
              <h3 className="text-lg font-semibold mb-3 text-blue-400">Sistema de Gestión Clínica</h3>
              <p className="text-gray-300 mb-4">
                Accede a nuestro sistema integral de gestión clínica con IA para automatización de citas por WhatsApp.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <Link href="/auth/login">
                  <Button variant="outline" className="border-blue-500 text-blue-400 hover:bg-blue-500 hover:text-white w-full sm:w-auto">
                    <LogIn className="mr-2 h-4 w-4" />
                    Iniciar Sesión
                  </Button>
                </Link>
                <Link href="/auth/sign-up">
                  <Button className="bg-blue-500 hover:bg-blue-600 text-white w-full sm:w-auto">
                    <UserPlus className="mr-2 h-4 w-4" />
                    Crear Cuenta
                  </Button>
                </Link>
                <Link href="/auth/forgot-password">
                  <Button variant="ghost" className="text-gray-400 hover:text-white w-full sm:w-auto">
                    ¿Olvidaste tu contraseña?
                  </Button>
                </Link>
              </div>
            </div>
          </div>

          <div className="h-[600px] relative">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 blur-3xl"></div>
            <Globe />
          </div>
        </section>

        <section id="features" className="container mx-auto px-6 lg:px-12 py-20">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4">Por qué elegir Boring Ventures AI</h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Descubre las características que nos convierten en líderes en soluciones de inteligencia artificial
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-6 hover:border-blue-500/50 transition-colors">
              <div className="bg-blue-500/10 rounded-lg p-3 w-fit mb-4">
                <Zap className="h-6 w-6 text-blue-400" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Procesamiento Ultrarrápido</h3>
              <p className="text-gray-400">Modelos de IA optimizados para respuestas instantáneas y procesamiento en tiempo real.</p>
            </div>

            <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-6 hover:border-blue-500/50 transition-colors">
              <div className="bg-blue-500/10 rounded-lg p-3 w-fit mb-4">
                <GlobeIcon className="h-6 w-6 text-blue-400" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Soluciones Escalables</h3>
              <p className="text-gray-400">Desde startups hasta grandes empresas, nuestras soluciones se adaptan a tu crecimiento.</p>
            </div>

            <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-6 hover:border-blue-500/50 transition-colors">
              <div className="bg-blue-500/10 rounded-lg p-3 w-fit mb-4">
                <Sparkles className="h-6 w-6 text-blue-400" />
              </div>
              <h3 className="text-xl font-semibold mb-2">IA de Vanguardia</h3>
              <p className="text-gray-400">Tecnología de punta con aprendizaje automático y redes neuronales avanzadas.</p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
