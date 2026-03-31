interface HeroSectionProps {
  restaurantName: string
}

export default function HeroSection({ restaurantName }: HeroSectionProps) {
  return (
    <section className="bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 text-white py-16 px-4">
      <div className="max-w-6xl mx-auto text-center">
        <p className="text-brand-200 text-sm font-medium uppercase tracking-widest mb-3">
          Bem-vindo ao
        </p>
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold mb-4 drop-shadow-lg">
          {restaurantName}
        </h1>
        <p className="text-brand-100 text-lg max-w-xl mx-auto mb-8">
          Sabores autênticos com ingredientes selecionados. Peça agora pelo nosso cardápio digital!
        </p>

        {/* Hours */}
        <div className="inline-flex flex-col sm:flex-row gap-4 sm:gap-8 bg-white/10 backdrop-blur-sm rounded-2xl px-6 py-4 border border-white/20">
          <div className="text-center">
            <p className="text-brand-200 text-xs font-medium uppercase tracking-wider">Almoço</p>
            <p className="text-white font-bold text-lg">11h – 15h</p>
            <p className="text-brand-200 text-xs">Seg à Sáb</p>
          </div>
          <div className="hidden sm:block w-px bg-white/20" />
          <div className="text-center">
            <p className="text-brand-200 text-xs font-medium uppercase tracking-wider">Jantar</p>
            <p className="text-white font-bold text-lg">18h – 23h</p>
            <p className="text-brand-200 text-xs">Ter à Dom</p>
          </div>
          <div className="hidden sm:block w-px bg-white/20" />
          <div className="text-center">
            <p className="text-brand-200 text-xs font-medium uppercase tracking-wider">Pedidos</p>
            <p className="text-white font-bold text-lg">WhatsApp</p>
            <p className="text-brand-200 text-xs">Delivery e Retirada</p>
          </div>
        </div>
      </div>
    </section>
  )
}
