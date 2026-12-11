import { Fragment, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { Facebook, Instagram, Twitter, Youtube, type LucideIcon } from "lucide-react";
import { notify } from "@/shared/lib/notify";

interface FooterService {
  mark: string;
  title: string;
  description: string;
}

type FooterLinkItem =
  | { label: string; kind: "catalog"; category: string }
  | { label: string; kind: "route"; to: "/profile" | "/wallets" }
  | { label: string; kind: "static" };

interface FooterLinkColumn {
  title: string;
  items: FooterLinkItem[];
}

interface FooterSocialLink {
  label: string;
  href: string;
  icon: LucideIcon;
}

const services: FooterService[] = [
  {
    mark: "W",
    title: "Segurança da carteira",
    description:
      "Proteja sua carteira e colecione arte digital verificada com confiança.",
  },
  {
    mark: "C",
    title: "Criadores em destaque",
    description:
      "Conheça artistas, estúdios e comunidades que moldam a cultura digital na rede.",
  },
  {
    mark: "D",
    title: "Alertas de lançamentos",
    description:
      "Receba calendários de cunhagem, novidades de listas de acesso e análises do mercado.",
  },
];

/**
 * The Pencil footer lists editorial/support destinations that are out of
 * scope for this delivery. Only real destinations become links; the remaining
 * entries render as static text so they never pretend to be functional (see
 * docs/architecture.md — footer deviation).
 */
const linkColumns: FooterLinkColumn[] = [
  {
    title: "Meu perfil",
    items: [
      { label: "Meu perfil", kind: "route", to: "/profile" },
      { label: "Minha coleção", kind: "static" },
      { label: "Atividade", kind: "static" },
      { label: "Estúdio do criador", kind: "static" },
      { label: "Lista de interesse", kind: "static" },
    ],
  },
  {
    title: "Central de ajuda",
    items: [
      { label: "Central de ajuda", kind: "static" },
      { label: "Como comprar NFTs", kind: "static" },
      { label: "Carteira e segurança", kind: "route", to: "/wallets" },
      { label: "Política do mercado", kind: "static" },
      { label: "Denunciar item", kind: "static" },
    ],
  },
  {
    title: "Coleções",
    items: [
      { label: "Arte digital", kind: "catalog", category: "Arte digital" },
      { label: "Fotografia", kind: "catalog", category: "Fotografia" },
      { label: "Música", kind: "catalog", category: "Música" },
      { label: "Arte 3D", kind: "catalog", category: "Arte 3D" },
      { label: "Utilidade", kind: "catalog", category: "Utilidade" },
    ],
  },
];

const socialLinks: FooterSocialLink[] = [
  { label: "Facebook", href: "https://www.facebook.com", icon: Facebook },
  { label: "Instagram", href: "https://www.instagram.com", icon: Instagram },
  { label: "Twitter", href: "https://twitter.com", icon: Twitter },
  { label: "YouTube", href: "https://www.youtube.com", icon: Youtube },
];

const walletBrands = ["METAMASK", "WALLETCONNECT", "COINBASE"];

const interactiveClass =
  "inline-block text-foreground transition-colors duration-state-change ease-state-change hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

function FooterLinkEntry({ item }: { item: FooterLinkItem }) {
  if (item.kind === "catalog") {
    return (
      <Link
        to="/"
        search={{ categories: [item.category], page: 1 }}
        className={interactiveClass}
      >
        {item.label}
      </Link>
    );
  }

  if (item.kind === "route") {
    return (
      <Link to={item.to} className={interactiveClass}>
        {item.label}
      </Link>
    );
  }

  return <span className="text-foreground">{item.label}</span>;
}

export function Footer() {
  const [email, setEmail] = useState("");

  const handleNewsletterSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    notify.info("Newsletter em breve", {
      description:
        "O cadastro na newsletter ainda não está disponível nesta demonstração.",
    });
    setEmail("");
  };

  return (
    <footer className="hidden w-full bg-card lg:block" aria-label="Rodapé do site">
      <div className="mx-auto w-full max-w-kurio px-gutter-xl pb-footer-section-bottom pt-gutter-xl">
        <div className="flex items-stretch gap-icon-2xs">
          {services.map((service) => (
            <Fragment key={service.mark}>
              <div className="flex flex-1 flex-col gap-footer-block-gap px-icon-2xs">
                <div className="flex flex-col gap-icon-2xs">
                  <div className="flex h-footer-icon w-footer-icon items-center justify-center rounded-footer-icon bg-primary">
                    <span className="text-footer-mark font-bold text-primary-foreground">
                      {service.mark}
                    </span>
                  </div>
                  <p className="text-detail-tab font-bold text-foreground">
                    {service.title}
                  </p>
                  <p className="text-body-md text-text-secondary">
                    {service.description}
                  </p>
                </div>
              </div>
              <div
                className="self-stretch border-l border-footer-divider"
                aria-hidden="true"
              />
            </Fragment>
          ))}

          <div className="flex w-footer-newsletter flex-col gap-footer-block-gap pl-icon-2xs">
            <div className="flex flex-col gap-gutter-md">
              <p className="text-footer-title font-bold text-foreground">
                Antecipe-se ao próximo lançamento
              </p>
              <form onSubmit={handleNewsletterSubmit} className="w-full">
                <div className="flex h-control w-full items-center overflow-hidden rounded-cta bg-surface-dark shadow-[var(--shadow-footer-input)]">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    aria-label="Digite seu e-mail para a newsletter"
                    placeholder="digite seu e-mail..."
                    className="min-w-0 flex-1 bg-transparent pl-icon-2xs text-footer-input text-foreground outline-none placeholder:text-text-muted"
                  />
                  <button
                    type="submit"
                    className="flex h-control w-footer-button shrink-0 items-center justify-center bg-primary text-footer-title font-bold text-primary-foreground transition-colors duration-state-change ease-state-change hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    Enviar
                  </button>
                </div>
              </form>
            </div>
            <p className="text-footer-meta text-text-secondary">
              Receba lançamentos selecionados, histórias de criadores e
              novidades do mercado.
            </p>
          </div>
        </div>
      </div>

      <div className="w-full bg-surface-dark">
        <div className="mx-auto flex w-full max-w-kurio flex-wrap items-center gap-section px-gutter-xl py-icon-sm">
          <span className="flex-1 text-body-sm font-bold tracking-hero-label text-foreground">
            KURIO
          </span>
          <span className="flex-1 whitespace-pre-line text-body-md text-foreground">
            {"Feito para colecionadores,\ncriadores e cultura"}
          </span>
          <a href="mailto:contato@email.com" className={`flex-1 ${interactiveClass}`}>
            contato@email.com
          </a>
          <a href="tel:+551140028922" className={interactiveClass}>
            +55 11 4002 8922
          </a>
        </div>
      </div>

      <div className="w-full bg-card">
        <div className="mx-auto w-full max-w-kurio px-gutter-xl py-gutter-xl">
          <div className="flex min-h-footer-deep items-start gap-footer-link-gap">
            {linkColumns.map((column) => (
              <div
                key={column.title}
                className="flex flex-1 flex-col gap-gutter-sm"
              >
                <p className="text-footer-title font-bold text-foreground">
                  {column.title}
                </p>
                <ul className="m-0 flex list-none flex-col p-0">
                  {column.items.map((item) => (
                    <li key={item.label} className="text-footer-link">
                      <FooterLinkEntry item={item} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <div className="flex w-footer-side-column flex-col gap-gutter-xl">
              <div className="flex flex-col gap-icon-sm">
                <p className="text-footer-title font-bold text-foreground">
                  Redes sociais
                </p>
                <div className="flex items-center gap-footer-block-gap">
                  {socialLinks.map((social) => {
                    const Icon = social.icon;
                    return (
                      <a
                        key={social.label}
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={social.label}
                        className="flex h-footer-social w-footer-social items-center justify-center rounded-sm border border-primary text-accent transition-colors duration-state-change ease-state-change hover:bg-primary hover:text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                      >
                        <Icon size={16} strokeWidth={1.6} aria-hidden="true" />
                      </a>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-icon-2xs">
                <p className="text-footer-title font-bold text-foreground">
                  Carteiras compatíveis
                </p>
                <div className="flex items-center rounded-cta border border-outline-variant bg-surface-dark px-gutter-sm py-gutter-sm">
                  <span className="text-overline font-bold tracking-footer-wallet text-accent">
                    {walletBrands.join(" • ")}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full bg-footer-bg-deep">
        <div className="mx-auto w-full max-w-kurio px-gutter-xl py-footer-copyright text-center text-footer-link text-foreground">
          © 2026 Kurio. Propriedade digital para todos.
        </div>
      </div>
    </footer>
  );
}
