import { motion, useInView } from "framer-motion";
import { useRef, useState, type ReactNode } from "react";
import { Code2, Layers, Database, Smartphone, Terminal, Wrench } from "lucide-react";

type TechCategory = "all" | "frontend" | "backend" | "mobile";

interface TechItem {
  name: string;
  category: Exclude<TechCategory, "all">;
  badge: string;
  icon?: ReactNode;
}

// Crisp uniform SVG icons (w-5 h-5)
const HTMLIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
    <path d="M1.5 0h21l-1.91 21.563L11.977 24l-8.564-2.438L1.5 0zm7.031 9.75l-.232-2.718 10.059.003.23-2.622L5.412 4.41l.698 8.01h9.126l-.326 3.426-2.91.804-2.955-.81-.188-2.11H6.248l.33 4.171L12 19.351l5.379-1.443.744-8.157H8.531z" />
  </svg>
);

const CSSIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
    <path d="M1.5 0h21l-1.91 21.563L11.977 24l-8.565-2.438L1.5 0zm17.09 4.413L5.41 4.41l.213 2.622 10.125.002-.255 2.716h-6.64l.24 2.573h6.182l-.366 3.523-2.91.804-2.956-.81-.188-2.11h-2.61l.29 3.855L12 19.288l5.373-1.53L18.59 4.414z" />
  </svg>
);

const JSIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
    <path d="M0 0h24v24H0V0zm22.034 18.276c-.175-1.095-.888-2.015-3.003-2.873-.736-.345-1.554-.585-1.797-1.14-.091-.33-.105-.51-.046-.705.15-.646.915-.84 1.515-.66.39.12.75.42.976.9 1.034-.676 1.034-.676 1.755-1.125-.27-.42-.404-.601-.586-.78-.63-.705-1.469-1.065-2.834-1.034l-.705.089c-.676.165-1.32.525-1.71 1.005-1.14 1.291-.811 3.541.569 4.471 1.365 1.02 3.361 1.244 3.616 2.205.24 1.17-.87 1.545-1.966 1.41-.811-.18-1.26-.586-1.755-1.336l-1.83 1.051c.21.48.45.689.81 1.109 1.74 1.756 6.09 1.666 6.871-1.004.029-.09.24-.705.074-1.65l.046.067zm-8.983-7.245h-2.248c0 1.938-.009 3.864-.009 5.805 0 1.232.063 2.363-.138 2.711-.33.689-1.18.601-1.566.48-.396-.196-.597-.466-.83-.855-.063-.105-.11-.196-.127-.196l-1.825 1.125c.305.63.75 1.172 1.324 1.517.855.51 2.004.675 3.207.405.783-.226 1.458-.691 1.811-1.411.51-.93.402-2.07.397-3.346.012-2.054 0-4.109 0-6.179l.004-.056z" />
  </svg>
);

const TSIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
    <path d="M1.125 0C.502 0 0 .502 0 1.125v21.75C0 23.498.502 24 1.125 24h21.75c.623 0 1.125-.502 1.125-1.125V1.125C24 .502 23.498 0 22.875 0zm17.363 9.75c.612 0 1.154.037 1.627.111a6.38 6.38 0 0 1 1.306.34v2.458a3.95 3.95 0 0 0-.643-.361 5.093 5.093 0 0 0-.717-.26 5.453 5.453 0 0 0-1.426-.2c-.3 0-.573.028-.819.086a2.1 2.1 0 0 0-.623.242c-.17.104-.3.229-.393.374a.888.888 0 0 0-.14.49c0 .196.053.373.156.529.104.156.252.304.443.444s.423.276.696.41c.273.135.582.274.926.416.47.197.892.407 1.266.628.374.222.695.473.963.753.268.279.472.598.614.957.142.359.214.776.214 1.253 0 .657-.125 1.21-.373 1.656a3.033 3.033 0 0 1-1.012 1.085 4.38 4.38 0 0 1-1.487.596c-.566.12-1.163.18-1.79.18a9.916 9.916 0 0 1-1.84-.164 5.544 5.544 0 0 1-1.512-.493v-2.63a5.033 5.033 0 0 0 3.237 1.2c.333 0 .624-.03.872-.09.249-.06.456-.144.623-.25.166-.108.29-.234.373-.38a1.023 1.023 0 0 0-.074-1.089 2.12 2.12 0 0 0-.537-.5 5.597 5.597 0 0 0-.807-.444 27.72 27.72 0 0 0-1.007-.436c-.918-.383-1.602-.852-2.053-1.405-.45-.553-.676-1.222-.676-2.005 0-.614.123-1.141.369-1.582.246-.441.58-.804 1.004-1.089a4.494 4.494 0 0 1 1.47-.629 7.536 7.536 0 0 1 1.77-.201zm-15.113.188h9.563v2.166H9.506v9.646H6.789v-9.646H3.375z" />
  </svg>
);

const TailwindIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
    <path d="M12.001 4.8c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624C13.666 10.618 15.027 12 18.001 12c3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C16.337 6.182 14.976 4.8 12.001 4.8zm-6 7.2c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624 1.177 1.194 2.538 2.576 5.512 2.576 3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C10.337 13.382 8.976 12 6.001 12z" />
  </svg>
);

const PythonIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
    <path d="M14.25.18l.9.2.73.26.59.3.45.32.34.34.25.34.16.33.1.3.04.26.02.2-.01.13V8.5l-.05.63-.13.55-.21.46-.26.38-.3.31-.33.25-.35.19-.35.14-.33.1-.3.07-.26.04-.21.02H8.77l-.69.05-.59.14-.5.22-.41.27-.33.32-.27.35-.2.36-.15.37-.1.35-.07.32-.04.27-.02.21v3.06H3.17l-.21-.03-.28-.07-.32-.12-.35-.18-.36-.26-.36-.36-.35-.46-.32-.59-.28-.73-.21-.88-.14-1.05-.05-1.23.06-1.22.16-1.04.24-.87.32-.71.36-.57.4-.44.42-.33.42-.24.4-.16.36-.1.32-.05.24-.01h.16l.06.01h8.16v-.83H6.18l-.01-2.75-.02-.37.05-.34.11-.31.17-.28.25-.26.31-.23.38-.2.44-.18.51-.15.58-.12.64-.1.71-.06.77-.04.84-.02 1.27.05zm-6.3 1.98l-.23.33-.08.41.08.41.23.34.33.22.41.09.41-.09.33-.22.23-.34.08-.41-.08-.41-.23-.33-.33-.22-.41-.09-.41.09zm13.09 3.95l.28.06.32.12.35.18.36.27.36.35.35.47.32.59.28.73.21.88.14 1.04.05 1.23-.06 1.23-.16 1.04-.24.86-.32.71-.36.57-.4.45-.42.33-.42.24-.4.16-.36.09-.32.05-.24.02-.16-.01h-8.22v.82h5.84l.01 2.76.02.36-.05.34-.11.31-.17.29-.25.25-.31.24-.38.2-.44.17-.51.15-.58.13-.64.09-.71.07-.77.04-.84.01-1.27-.04-1.07-.14-.9-.2-.73-.25-.59-.3-.45-.33-.34-.34-.25-.34-.16-.33-.1-.3-.04-.25-.02-.2.01-.13v-5.34l.05-.64.13-.54.21-.46.26-.38.3-.32.33-.24.35-.2.35-.14.33-.1.3-.06.26-.04.21-.02.13-.01h5.84l.69-.05.59-.14.5-.21.41-.28.33-.32.27-.35.2-.36.15-.36.1-.35.07-.32.04-.28.02-.21V6.07h2.09l.14.01zm-6.47 14.25l-.23.33-.08.41.08.41.23.33.33.23.41.08.41-.08.33-.23.23-.33.08-.41-.08-.41-.23-.33-.33-.23-.41-.08-.41.08z" />
  </svg>
);

const ReactIconSVG = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
    <path d="M14.23 12.004a2.236 2.236 0 0 1-2.235 2.236 2.236 2.236 0 0 1-2.236-2.236 2.236 2.236 0 0 1 2.235-2.236 2.236 2.236 0 0 1 2.236 2.236zm2.648-10.69c-1.346 0-3.107.96-4.888 2.622-1.78-1.653-3.542-2.602-4.887-2.602-.41 0-.783.093-1.106.278-1.375.793-1.683 3.264-.973 6.365C1.98 8.917 0 10.42 0 12.004c0 1.59 1.99 3.097 5.043 4.03-.704 3.113-.39 5.588.988 6.38.32.187.69.275 1.102.275 1.345 0 3.107-.96 4.888-2.624 1.78 1.654 3.542 2.603 4.887 2.603.41 0 .783-.09 1.106-.275 1.374-.792 1.683-3.263.973-6.365C22.02 15.096 24 13.59 24 12.004c0-1.59-1.99-3.097-5.043-4.032.704-3.11.39-5.587-.988-6.38-.318-.184-.688-.277-1.092-.278zm-.005 1.09v.006c.225 0 .406.044.558.127.666.382.955 1.835.73 3.704-.054.46-.142.945-.25 1.44-.96-.236-2.006-.417-3.107-.534-.66-.905-1.345-1.727-2.035-2.447 1.592-1.48 3.087-2.292 4.105-2.295zm-9.77.02c1.012 0 2.514.808 4.11 2.28-.686.72-1.37 1.537-2.02 2.442-1.107.117-2.154.298-3.113.538-.112-.49-.195-.964-.254-1.42-.23-1.868.054-3.32.714-3.707.19-.09.4-.127.563-.132zm4.882 3.05c.455.468.91.992 1.36 1.564-.44-.02-.89-.034-1.345-.034-.46 0-.915.01-1.36.034.44-.572.895-1.096 1.345-1.565zM12 8.1c.74 0 1.477.034 2.202.093.406.582.802 1.203 1.183 1.86.372.64.71 1.29 1.018 1.946-.308.655-.646 1.31-1.013 1.95-.38.66-.773 1.288-1.18 1.87-.728.063-1.466.098-2.21.098-.74 0-1.477-.035-2.202-.093-.406-.582-.802-1.204-1.183-1.86-.372-.64-.71-1.29-1.018-1.946.303-.657.646-1.313 1.013-1.954.38-.66.773-1.286 1.18-1.868.728-.064 1.466-.098 2.21-.098z" />
  </svg>
);

const VueIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
    <path d="M24,1.61H14.06L12,5.16,9.94,1.61H0L12,22.39ZM12,14.08,5.16,2.23H9.59L12,6.41l2.41-4.18h4.43Z" />
  </svg>
);

const NextJSIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
    <path d="M11.5725 0c-.1763 0-.3098.0013-.3584.0067-.0516.0053-.2159.021-.3636.0328-3.4088.3073-6.6017 2.1463-8.624 4.9728C1.1004 6.584.3802 8.3666.1082 10.255c-.0962.659-.108.8537-.108 1.7474s.012 1.0884.108 1.7476c.652 4.506 3.8591 8.2919 8.2087 9.6945.7789.2511 1.6.4223 2.5337.5255.3636.04 1.9354.04 2.299 0 1.6117-.1783 2.9772-.577 4.3237-1.2643.2065-.1056.2464-.1337.2183-.1573-.0188-.0139-.8987-1.1938-1.9543-2.62l-1.919-2.592-2.4047-3.5583c-1.3231-1.9564-2.4117-3.556-2.4211-3.556-.0094-.0026-.0187 1.5787-.0235 3.509-.0067 3.3802-.0093 3.5162-.0516 3.596-.061.115-.108.1618-.2064.2134-.075.0374-.1408.0445-.495.0445h-.406l-.1078-.068a.4383.4383 0 01-.1572-.1712l-.0493-.1056.0053-4.703.0067-4.7054.0726-.0915c.0376-.0493.1174-.1125.1736-.143.0962-.047.1338-.0517.5765-.0517.5765 0 .6258.0187.7948.1547.0516.0423 1.3401 2.0017 2.8648 4.3543 1.5247 2.3527 3.4899 5.3803 4.3695 6.7283l1.5992 2.4514.0808-.053c.7148-.4651 1.4738-1.1259 2.1032-1.8296 1.3351-1.4905 2.2048-3.3238 2.5176-5.3102.0962-.659.108-.8537.108-1.7474s-.012-1.0884-.108-1.7476C23.4537 8.1051 20.2467 4.3191 15.8972 2.9165 15.1169 2.6652 14.2958 2.494 13.3588 2.3909c-.3636-.04-1.909-.043-2.2863 0z" />
  </svg>
);

const SvelteIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
    <path d="M20.08 6.533c-1.413-2.168-4.316-2.897-6.542-1.653l-4.04 2.265c-.726.408-1.293.996-1.66 1.715-.31.606-.459 1.29-.433 1.977-.584.572-.968 1.31-1.104 2.123-.18 1.038.033 2.108.597 3.007.326.522.767.965 1.29 1.298-.26.66-.373 1.373-.327 2.085a4.46 4.46 0 00.765 2.227c1.412 2.168 4.315 2.897 6.541 1.653l4.04-2.265c.727-.408 1.294-.996 1.661-1.715.31-.606.459-1.29.433-1.977.584-.572.968-1.31 1.104-2.123.18-1.038-.033-2.108-.597-3.007a4.304 4.304 0 00-1.29-1.298c.26-.66.373-1.373.327-2.085a4.46 4.46 0 00-.765-2.227z" />
  </svg>
);

const NodeIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
    <path d="M11.998 24c-.321 0-.641-.084-.922-.247l-2.936-1.737c-.438-.245-.224-.332-.08-.383.585-.203.703-.25 1.328-.604.065-.037.151-.023.218.017l2.256 1.339c.082.045.197.045.272 0l8.795-5.076c.082-.047.134-.141.134-.238V6.921c0-.099-.053-.192-.137-.242l-8.791-5.072c-.081-.047-.189-.047-.271 0L3.075 6.68C2.99 6.729 2.936 6.825 2.936 6.921v10.15c0 .097.054.189.139.235l2.409 1.392c1.307.654 2.108-.116 2.108-.89V7.787c0-.142.114-.253.256-.253h1.115c.139 0 .255.112.255.253v10.021c0 1.745-.95 2.745-2.604 2.745-.508 0-.909 0-2.026-.551L2.28 18.675c-.57-.329-.922-.945-.922-1.604V6.921c0-.659.353-1.275.922-1.603l8.795-5.082c.557-.315 1.296-.315 1.848 0l8.794 5.082c.57.329.924.944.924 1.603v10.15c0 .659-.354 1.273-.924 1.604l-8.794 5.078c-.28.163-.6.247-.925.247z" />
  </svg>
);

const DjangoIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
    <path d="M11.146 0h3.924v18.166c-2.013.382-3.491.535-5.096.535-4.791 0-7.288-2.166-7.288-6.32 0-4.002 2.65-6.6 6.753-6.6.637 0 1.121.05 1.707.203zm0 9.143a3.894 3.894 0 00-1.325-.204c-1.988 0-3.134 1.223-3.134 3.365 0 2.09 1.096 3.236 3.109 3.236.433 0 .79-.025 1.35-.102V9.142zM21.314 6.06v9.098c0 3.134-.229 4.638-.917 5.937-.637 1.249-1.478 2.039-3.211 2.905l-3.644-1.733c1.733-.815 2.574-1.53 3.109-2.625.561-1.121.739-2.421.739-5.835V6.059h3.924zM17.39.021h3.924v4.026H17.39z" />
  </svg>
);

const SupabaseIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
    <path d="M11.9 1.036c-.015-.986-1.26-1.41-1.874-.637L.764 12.05C-.33 13.427.65 15.455 2.409 15.455h9.579l.113 7.51c.014.985 1.259 1.408 1.873.636l9.262-11.653c1.093-1.375.113-3.403-1.645-3.403h-9.642z" />
  </svg>
);

const FirebaseIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
    <path d="M3.89 15.672L6.255.461A.542.542 0 017.27.288l2.543 4.771zm16.794 3.692l-2.25-14a.54.54 0 00-.919-.295L3.316 19.365l7.856 4.427a1.621 1.621 0 001.588 0zM14.3 7.147l-1.82-3.482a.542.542 0 00-.96 0L3.53 17.984z" />
  </svg>
);

const PHPIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
    <path d="M7.01 10.207h-.944l-.515 2.648h.838c.556 0 .97-.105 1.242-.314.272-.21.455-.559.55-1.049.092-.47.05-.802-.124-.995-.175-.193-.523-.29-1.047-.29zM12 5.688C5.373 5.688 0 8.514 0 12s5.373 6.313 12 6.313S24 15.486 24 12c0-3.486-5.373-6.312-12-6.312zm-3.26 7.451c-.261.25-.575.438-.917.551-.336.108-.765.164-1.285.164H5.357l-.327 1.681H3.652l1.23-6.326h2.65c.797 0 1.378.209 1.744.628.366.418.476 1.002.33 1.752a2.836 2.836 0 0 1-.349.848c-.143.256-.34.49-.517.652z" />
  </svg>
);

const JavaIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
    <path d="M8.851 18.56s-.917.534.653.714c1.902.218 2.874.187 4.969-.211 0 0 .552.346 1.321.646-4.699 2.013-10.633-.118-6.943-1.149M8.276 15.933s-1.028.761.542.924c2.032.209 3.636.227 6.413-.308 0 0 .384.389.987.602-5.679 1.661-12.007.13-7.942-1.218M13.116 11.475c1.158 1.333-.304 2.533-.304 2.533s2.939-1.518 1.589-3.418c-1.261-1.772-2.228-2.652 3.007-5.688 0-.001-8.216 2.051-4.292 6.573M19.33 20.504s.679.559-.747.991c-2.712.822-11.288 1.069-13.669.033-.856-.373.75-.89 1.254-.998.527-.114.828-.093.828-.093-.953-.671-6.156 1.317-2.643 1.887 9.58 1.553 17.462-.7 14.977-1.82M14.401 0s2.494 2.494-2.365 6.33c-3.896 3.077-.888 4.832-.001 6.836-2.274-2.053-3.943-3.858-2.824-5.539 1.644-2.469 6.197-3.665 5.19-7.627" />
  </svg>
);

const CppIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
    <path d="M22.394 6c-.167-.29-.398-.543-.652-.69L12.926.22c-.509-.294-1.34-.294-1.848 0L2.26 5.31c-.508.293-.923 1.013-.923 1.6v10.18c0 .294.104.62.271.91.167.29.398.543.652.689l8.816 5.091c.508.293 1.34.293 1.848 0l8.816-5.091c.254-.146.485-.399.652-.689.167-.29.27-.616.27-.91V6.91c.003-.294-.1-.62-.268-.91zM12 19.11c-3.92 0-7.109-3.19-7.109-7.11 0-3.92 3.19-7.11 7.11-7.11a7.133 7.133 0 016.156 3.553l-3.076 1.78a3.567 3.567 0 00-3.08-1.78A3.56 3.56 0 008.444 12 3.56 3.56 0 0012 15.555a3.57 3.57 0 003.08-1.778l3.078 1.78A7.135 7.135 0 0112 19.11zm7.11-6.715h-.79v.79h-.79v-.79h-.79v-.79h.79v-.79h.79v.79h.79zm2.962 0h-.79v.79h-.79v-.79h-.79v-.79h.79v-.79h.79v.79h.79z" />
  </svg>
);

const PrismaIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
    <path d="M21.807 18.285L13.553.756a1.324 1.324 0 00-1.129-.754 1.31 1.31 0 00-1.208.634L2.21 15.265a1.345 1.345 0 00.022 1.448l4.186 6.652a1.337 1.337 0 001.51.568l12.976-3.854a1.334 1.334 0 00.903-1.794zm-1.716.06L9.06 21.622a.502.502 0 01-.636-.585l3.609-17.289c.078-.37.596-.42.748-.072l7.614 14.058a.502.502 0 01-.304.611z" />
  </svg>
);

const techStack: TechItem[] = [
  // Frontend
  { name: "TypeScript", category: "frontend", badge: "TS", icon: <TSIcon /> },
  { name: "React", category: "frontend", badge: "RC", icon: <ReactIconSVG /> },
  { name: "Next.js", category: "frontend", badge: "NX", icon: <NextJSIcon /> },
  { name: "Tailwind CSS", category: "frontend", badge: "TW", icon: <TailwindIcon /> },
  { name: "JavaScript", category: "frontend", badge: "JS", icon: <JSIcon /> },
  { name: "Vue", category: "frontend", badge: "VU", icon: <VueIcon /> },
  { name: "Svelte", category: "frontend", badge: "SV", icon: <SvelteIcon /> },
  { name: "HTML5", category: "frontend", badge: "H5", icon: <HTMLIcon /> },
  { name: "CSS3", category: "frontend", badge: "C3", icon: <CSSIcon /> },
  // Backend & Data
  { name: "Node.js", category: "backend", badge: "ND", icon: <NodeIcon /> },
  { name: "Python", category: "backend", badge: "PY", icon: <PythonIcon /> },
  { name: "Django", category: "backend", badge: "DJ", icon: <DjangoIcon /> },
  { name: "Flask", category: "backend", badge: "FL" },
  { name: "Supabase", category: "backend", badge: "SB", icon: <SupabaseIcon /> },
  { name: "Firebase", category: "backend", badge: "FB", icon: <FirebaseIcon /> },
  { name: "MySQL", category: "backend", badge: "SQ" },
  { name: "TursoDB", category: "backend", badge: "TD" },
  { name: "Drizzle", category: "backend", badge: "DZ" },
  { name: "Prisma", category: "backend", badge: "PR", icon: <PrismaIcon /> },
  { name: "PHP", category: "backend", badge: "PH", icon: <PHPIcon /> },
  // Mobile, Systems & AI
  { name: "React Native", category: "mobile", badge: "RN", icon: <ReactIconSVG /> },
  { name: "Java", category: "mobile", badge: "JV", icon: <JavaIcon /> },
  { name: "C++", category: "mobile", badge: "C+", icon: <CppIcon /> },
  { name: "Jupyter", category: "mobile", badge: "JN" },
];

// Tool icons
const PhotoshopIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
    <path d="M9.85 8.42c-.37-.15-.77-.21-1.18-.2-.26 0-.49 0-.68.01v3.36c.11.01.25.02.39.02.63 0 1.25-.18 1.6-.58.32-.35.49-.81.48-1.33.01-.49-.15-.95-.61-1.28zM24 3v18c0 1.66-1.34 3-3 3H3c-1.66 0-3-1.34-3-3V3c0-1.66 1.34-3 3-3h18c1.66 0 3 1.34 3 3zM11.27 9.78c-.01-.82-.27-1.52-.72-2-.48-.52-1.22-.79-2.18-.79-.92 0-1.75.11-2.32.24v7.28h1.83v-2.55c.19.01.4.02.59.02.75 0 1.46-.17 2.01-.55.6-.43.91-1.15.89-1.91.02-.03.02-.05-.1-.74zm6.12 2.28c-.01-.71-.23-1.28-.63-1.67-.43-.41-1.05-.63-1.83-.63-.51 0-.98.06-1.47.2v6.04h1.71v-2.13c.14.03.35.05.57.05.5 0 .97-.12 1.35-.38.42-.29.64-.75.64-1.31.01-.05.01-.11-.34-2.17zm-3.02-1.07c.37 0 .57.23.57.6v.01c0 .38-.2.6-.57.6-.37 0-.57-.22-.57-.6v-.01c0-.37.2-.6.57-.6z" />
  </svg>
);

const CanvaIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
    <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 17.633c-.15.14-.335.21-.52.21a.747.747 0 01-.54-.227c-.29-.3-.28-.78.02-1.07.89-.85 1.38-2.01 1.38-3.23 0-2.48-2.02-4.5-4.5-4.5-1.21 0-2.37.49-3.22 1.37-.29.3-.77.31-1.07.02-.3-.29-.31-.77-.02-1.07 1.12-1.16 2.66-1.82 4.31-1.82 3.31 0 6 2.69 6 6 0 1.62-.65 3.15-1.83 4.3z" />
  </svg>
);

const FigmaIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
    <path d="M15.852 8.981h-4.588V0h4.588c2.476 0 4.49 2.014 4.49 4.49s-2.014 4.491-4.49 4.491zM12.735 7.51h3.117c1.665 0 3.019-1.355 3.019-3.019s-1.355-3.019-3.019-3.019h-3.117V7.51zm0 1.471H8.148c-2.476 0-4.49-2.014-4.49-4.49S5.672 0 8.148 0h4.588v8.981zm-4.587-7.51c-1.665 0-3.019 1.355-3.019 3.019s1.354 3.02 3.019 3.02h3.117V1.471H8.148zm4.587 15.019H8.148c-2.476 0-4.49-2.014-4.49-4.49s2.014-4.49 4.49-4.49h4.588v8.98zM8.148 8.981c-1.665 0-3.019 1.355-3.019 3.019s1.355 3.019 3.019 3.019h3.117V8.981H8.148zM8.172 24c-2.489 0-4.515-2.014-4.515-4.49s2.014-4.49 4.49-4.49h4.588v4.441c0 2.503-2.047 4.539-4.563 4.539zm-.024-7.51a3.023 3.023 0 00-3.019 3.019c0 1.665 1.365 3.019 3.044 3.019 1.705 0 3.093-1.376 3.093-3.068v-2.97H8.148zm7.704 0h-.098c-2.476 0-4.49-2.014-4.49-4.49s2.014-4.49 4.49-4.49h.098c2.476 0 4.49 2.014 4.49 4.49s-2.014 4.49-4.49 4.49zm-.049-7.51a3.023 3.023 0 00-3.019 3.019c0 1.665 1.355 3.019 3.019 3.019h.098c1.665 0 3.019-1.355 3.019-3.019s-1.355-3.019-3.019-3.019h-.098z" />
  </svg>
);

const MiroIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
    <path d="M17.392 0H13.9L17 4.808 10.464 0H6.972l3.1 5.478L3.536 0H0l6.974 12.264L0 24h3.536l6.536-11.486L6.972 24h3.492l6.536-12.26L13.9 24h3.492l6.608-12L17.392 0z" />
  </svg>
);

const CapcutIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
    <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm-1.5 16.5v-9l7.5 4.5-7.5 4.5z" />
  </svg>
);

const GitIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
    <path d="M23.546 10.93L13.067.452c-.604-.603-1.582-.603-2.188 0L8.708 2.627l2.76 2.76c.645-.215 1.379-.07 1.889.441.516.515.658 1.258.438 1.9l2.658 2.66c.645-.223 1.387-.078 1.9.435.721.72.721 1.884 0 2.604-.719.719-1.881.719-2.6 0-.539-.541-.674-1.337-.404-1.996L12.86 8.955v6.525c.176.086.342.203.488.348.713.721.713 1.883 0 2.6-.719.721-1.889.721-2.609 0-.719-.719-.719-1.879 0-2.598.182-.18.387-.316.605-.406V8.835c-.217-.091-.424-.222-.6-.401-.545-.545-.676-1.342-.396-2.009L7.636 3.7.45 10.881c-.6.605-.6 1.584 0 2.189l10.48 10.477c.604.604 1.582.604 2.186 0l10.43-10.43c.605-.603.605-1.582 0-2.187" />
  </svg>
);

const tools = [
  { name: "Figma", role: "UI / UX", icon: <FigmaIcon /> },
  { name: "Photoshop", role: "Graphics", icon: <PhotoshopIcon /> },
  { name: "Canva", role: "Social", icon: <CanvaIcon /> },
  { name: "CapCut", role: "Video", icon: <CapcutIcon /> },
  { name: "Miro", role: "Flows", icon: <MiroIcon /> },
  { name: "Git & VS Code", role: "Workflow", icon: <GitIcon /> },
];

const skills = [
  "Full-Stack Engineering",
  "UI / UX Design",
  "Graphic & Brand Design",
  "Interactive Frontends",
  "Video Editing",
  "Social Media Direction",
];

const categoryTabs: { id: TechCategory; label: string; icon: ReactNode }[] = [
  { id: "all", label: "All", icon: <Layers className="w-3.5 h-3.5" /> },
  { id: "frontend", label: "Frontend", icon: <Code2 className="w-3.5 h-3.5" /> },
  { id: "backend", label: "Backend & DB", icon: <Database className="w-3.5 h-3.5" /> },
  { id: "mobile", label: "Mobile & Core", icon: <Smartphone className="w-3.5 h-3.5" /> },
];

interface BentoItemProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

const BentoItem = ({ children, className = "", delay = 0 }: BentoItemProps) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const isInView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <motion.div
      ref={ref}
      className={`glass relative rounded-[1.75rem] p-5 sm:p-6 group overflow-hidden border border-blue-500/15 hover:border-blue-500/35 transition-colors duration-300 ${className}`}
      initial={{ opacity: 0, y: 24 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.45, delay }}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/[0.08] via-transparent to-sky-400/[0.06] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
      <div className="relative z-10 h-full flex flex-col">{children}</div>
    </motion.div>
  );
};

export const BentoGrid = () => {
  const [activeCategory, setActiveCategory] = useState<TechCategory>("all");

  const visibleTech =
    activeCategory === "all"
      ? techStack
      : techStack.filter((item) => item.category === activeCategory);

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-5 h-full">
      {/* 1. Core Skillset + Short Bio (7 cols) */}
      <BentoItem className="md:col-span-7" delay={0}>
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.22em] text-blue-500 dark:text-sky-400 font-bold">
            <Terminal className="w-3.5 h-3.5" />
            Core Skillset
          </span>
          <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
            01 / Disciplines
          </span>
        </div>

        <p className="text-sm text-muted-foreground leading-relaxed mb-5">
          I combine clean full-stack architecture with sharp visual storytelling — turning complex ideas into responsive web apps, mobile tools, and cohesive brand systems.
        </p>

        <div className="flex flex-wrap gap-2 mt-auto">
          {skills.map((skill) => (
            <span
              key={skill}
              className="px-3.5 py-1.5 rounded-full border border-blue-500/20 bg-blue-500/[0.08] hover:bg-blue-500/15 hover:border-blue-400/45 text-[11px] font-bold uppercase tracking-wider text-foreground transition-colors"
            >
              {skill}
            </span>
          ))}
        </div>
      </BentoItem>

      {/* 2. Creative & Workflow Tools — balanced 2x3 grid (5 cols) */}
      <BentoItem className="md:col-span-5" delay={0.08}>
        <div className="flex items-center justify-between gap-2 mb-4">
          <span className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.22em] text-blue-500 dark:text-sky-400 font-bold">
            <Wrench className="w-3.5 h-3.5" />
            My Tools
          </span>
          <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
            02 / Suite
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2.5 mt-auto">
          {tools.map((tool) => (
            <div
              key={tool.name}
              className="flex flex-col items-center justify-center gap-1.5 p-2.5 rounded-2xl bg-background/40 dark:bg-white/[0.03] border border-border/60 hover:border-blue-500/40 hover:bg-blue-500/10 hover:-translate-y-0.5 transition-all text-center group/tool"
            >
              <span className="w-9 h-9 rounded-xl bg-blue-500/12 text-blue-500 dark:text-sky-400 flex items-center justify-center group-hover/tool:scale-110 transition-transform">
                {tool.icon}
              </span>
              <span className="text-[11px] font-bold text-foreground leading-tight">
                {tool.name}
              </span>
              <span className="text-[9px] font-mono uppercase tracking-wider text-muted-foreground leading-none">
                {tool.role}
              </span>
            </div>
          ))}
        </div>
      </BentoItem>

      {/* 3. Tech Stack & Languages with interactive category tabs (12 cols) */}
      <BentoItem className="md:col-span-12" delay={0.14}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.22em] text-blue-500 dark:text-sky-400 font-bold">
              <Code2 className="w-3.5 h-3.5" />
              Languages & Stack
            </span>
            <span className="px-2 py-0.5 rounded-full bg-blue-500/12 text-blue-500 dark:text-sky-400 text-[10px] font-mono font-bold">
              {visibleTech.length}
            </span>
          </div>

          {/* Interactive Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {categoryTabs.map((tab) => {
              const isActive = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveCategory(tab.id)}
                  data-cursor={`filter ${tab.label.toLowerCase()}`}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider transition-all ${
                    isActive
                      ? "bg-primary-gradient text-white shadow-md shadow-blue-500/25"
                      : "bg-background/50 dark:bg-white/[0.04] text-muted-foreground hover:text-foreground border border-border/60 hover:border-blue-500/35"
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
          {visibleTech.map((tech) => (
            <div
              key={tech.name}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-background/45 dark:bg-white/[0.03] border border-border/60 hover:border-blue-500/45 hover:bg-blue-500/10 hover:-translate-y-0.5 transition-all group/tech"
            >
              <span className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/15 text-foreground group-hover/tech:text-blue-500 dark:group-hover/tech:text-sky-400 flex items-center justify-center shrink-0 transition-colors">
                {tech.icon ?? (
                  <span className="text-[11px] font-mono font-black tracking-tight">
                    {tech.badge}
                  </span>
                )}
              </span>
              <span className="text-xs font-semibold text-foreground/90 group-hover/tech:text-foreground truncate">
                {tech.name}
              </span>
            </div>
          ))}
        </div>
      </BentoItem>
    </div>
  );
};
