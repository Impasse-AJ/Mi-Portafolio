import { ExternalLink, Github, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';
import { AI_PRODUCTS } from '../data.ts';
import type { AiProductItem } from '../types.ts';

const ACCENT = {
  violet: {
    text: 'text-violet-600 dark:text-accent-violet',
    glow: 'bg-[radial-gradient(ellipse_at_center,rgba(124,58,237,0.10)_0%,transparent_70%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(196,181,253,0.12)_0%,transparent_70%)]',
    button: 'bg-violet-600 dark:bg-accent-violet hover:bg-violet-700 dark:hover:bg-accent-violet/85',
  },
  cyan: {
    text: 'text-[#0e7490] dark:text-accent-cyan',
    glow: 'bg-[radial-gradient(ellipse_at_center,rgba(8,145,178,0.10)_0%,transparent_70%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(39,245,238,0.10)_0%,transparent_70%)]',
    button: 'bg-[#0e7490] dark:bg-accent-cyan hover:bg-[#155e75] dark:hover:bg-accent-cyan/85',
  },
} as const;

function Capturas({ product }: { product: AiProductItem }) {
  const phones = product.imageKind === 'phone';
  return (
    <div className="relative bg-[#f5f5f7] dark:bg-[#1c1c1e] border-b border-[#d2d2d7] dark:border-white/8 overflow-hidden px-4 sm:px-8 pt-6 sm:pt-10">
      <div className={`absolute inset-0 ${ACCENT[product.accent].glow}`} />
      <div className={phones
        ? 'relative flex justify-center gap-3 sm:gap-8 h-52 sm:h-80 md:h-[26rem]'
        : 'relative mx-auto max-w-3xl h-52 sm:h-80 md:h-[26rem]'}
      >
        {product.images.map(({ src, mobileSrc, alt, width, height }) => (
          <picture key={src} className="contents">
            {mobileSrc && <source media="(max-width: 639px)" srcSet={mobileSrc} />}
            <img
              src={src}
              alt={alt}
              width={width}
              height={height}
              loading="lazy"
              decoding="async"
              className={phones
                ? 'w-[30%] max-w-[13.5rem] h-auto self-start rounded-t-xl sm:rounded-t-3xl border border-b-0 border-[#d2d2d7] dark:border-white/15 shadow-lg'
                : 'w-full h-full object-cover object-left-top sm:object-top rounded-t-xl border border-b-0 border-[#d2d2d7] dark:border-white/15 shadow-lg'}
            />
          </picture>
        ))}
      </div>
    </div>
  );
}

export default function ProductosIA() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <span className="text-xs font-mono font-bold tracking-widest text-[#6e6e73] dark:text-[#a1a1a6] uppercase whitespace-nowrap">
          productos con IA
        </span>
        <div className="h-px flex-1 bg-[#d2d2d7] dark:bg-white/10"></div>
      </div>

      <p className="text-[#6e6e73] dark:text-[#a1a1a6] text-sm md:text-base leading-relaxed max-w-2xl">
        Dos productos que he definido, probado y desplegado dirigiendo agentes de programación, que escribieron la mayor parte del código. En los dos, el sistema comprueba lo que responde la IA antes de darlo por bueno.
      </p>

      {AI_PRODUCTS.map((product) => {
        const accent = ACCENT[product.accent];
        return (
          <motion.article
            key={product.id}
            className="rounded-2xl border border-[#d2d2d7] dark:border-white/10 overflow-hidden shadow-sm dark:shadow-none bg-white dark:bg-[#111111]"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6 }}
          >
            <Capturas product={product} />

            <div className="p-6 md:p-8 space-y-7">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <div>
                  <h4 className="text-[#1d1d1f] dark:text-[#f5f5f7] font-display font-bold text-2xl tracking-tight">{product.title}</h4>
                  <p className={`${accent.text} text-xs font-mono font-medium mt-1`}>{product.tagline}</p>
                </div>
                <span className={`self-start flex-shrink-0 inline-flex items-center px-3 py-1.5 rounded-full text-[11px] font-mono font-bold border ${product.live
                  ? 'bg-green-50 dark:bg-green-500/10 border-green-200 dark:border-green-500/25 text-green-700 dark:text-green-400'
                  : 'bg-[#f5f5f7] dark:bg-white/5 border-[#d2d2d7] dark:border-white/15 text-[#6e6e73] dark:text-[#a1a1a6]'}`}
                >
                  {product.status}
                </span>
              </div>

              <p className="text-[#1d1d1f] dark:text-[#d1d1d6] text-sm md:text-base leading-relaxed max-w-3xl">{product.description}</p>

              <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {product.results.map(({ value, label }) => (
                  <div key={label} className="flex flex-col-reverse justify-end rounded-xl bg-[#f5f5f7] dark:bg-white/4 border border-[#d2d2d7] dark:border-white/8 p-4">
                    <dt className="text-xs text-[#6e6e73] dark:text-[#a1a1a6] leading-snug mt-1">{label}</dt>
                    <dd className="text-xl font-display font-bold tracking-tight text-[#1d1d1f] dark:text-[#f5f5f7]">{value}</dd>
                  </div>
                ))}
              </dl>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-7 lg:gap-10">
                <div className="space-y-3">
                  <h5 className="text-sm font-bold text-[#1d1d1f] dark:text-[#f5f5f7]">Cómo se comprueba la IA</h5>
                  <ul className="space-y-2.5 text-sm text-[#6e6e73] dark:text-[#a1a1a6] leading-relaxed">
                    {product.checks.map((check) => (
                      <li key={check} className="flex items-start gap-2.5">
                        <ShieldCheck size={16} className={`${accent.text} flex-shrink-0 mt-0.5`} />
                        <span>{check}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-3">
                  <h5 className="text-sm font-bold text-[#1d1d1f] dark:text-[#f5f5f7]">Con qué está hecho</h5>
                  <dl className="text-sm divide-y divide-[#d2d2d7] dark:divide-white/8">
                    {product.stack.map(({ label, value }) => (
                      <div key={label} className="grid grid-cols-[7rem_1fr] gap-3 py-2 first:pt-0">
                        <dt className="text-[#6e6e73] dark:text-[#a1a1a6]">{label}</dt>
                        <dd className="text-[#1d1d1f] dark:text-[#d1d1d6]">{value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>

              {(product.liveUrl || product.codeUrl) && (
                <div className="flex flex-wrap justify-center gap-4 pt-7 border-t border-[#d2d2d7] dark:border-white/8">
                  {product.liveUrl && (
                    <a
                      href={product.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`flex items-center gap-2 px-8 py-3 ${accent.button} text-white dark:text-[#1d1d1f] rounded-xl text-sm font-semibold transition-colors duration-150 shadow-sm`}
                    >
                      <ExternalLink size={15} />
                      Ver omazoku.es
                    </a>
                  )}
                  {product.codeUrl && (
                    <a
                      href={product.codeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Ver código de ${product.title} en GitHub`}
                      className="flex items-center gap-2 px-8 py-3 bg-[#1d1d1f] dark:bg-white/8 hover:bg-[#3a3a3c] dark:hover:bg-white/12 text-white border border-transparent dark:border-white/15 rounded-xl text-sm font-semibold transition-colors duration-150"
                    >
                      <Github size={15} />
                      Ver GitHub
                    </a>
                  )}
                </div>
              )}
            </div>
          </motion.article>
        );
      })}
    </div>
  );
}
