import type {NextConfig} from 'next';
const dev=process.env.NODE_ENV!=='production';
const csp=[
 "default-src 'self'",
 `script-src 'self' 'unsafe-inline'${dev?" 'unsafe-eval'":''}`,
 "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
 "img-src 'self' data: blob:",
 "font-src 'self' data: https://fonts.gstatic.com",
 "connect-src 'self' https://open.er-api.com",
 "worker-src 'self' blob:",
 "media-src 'self'",
 "object-src 'none'",
 "base-uri 'self'",
 "form-action 'self'",
 "frame-ancestors 'none'",
 "frame-src 'none'",
 ...(dev?[]:["upgrade-insecure-requests"]),
].join('; ');
const securityHeaders=[
 {key:'Content-Security-Policy',value:csp},
 {key:'Strict-Transport-Security',value:'max-age=63072000; includeSubDomains; preload'},
 {key:'X-Content-Type-Options',value:'nosniff'},
 {key:'X-Frame-Options',value:'DENY'},
 {key:'Referrer-Policy',value:'strict-origin-when-cross-origin'},
 {key:'Permissions-Policy',value:'camera=(), microphone=(), geolocation=(), payment=(), usb=()'},
 {key:'Cross-Origin-Opener-Policy',value:'same-origin'},
 {key:'Cross-Origin-Resource-Policy',value:'same-origin'},
 {key:'X-DNS-Prefetch-Control',value:'off'},
 {key:'X-Permitted-Cross-Domain-Policies',value:'none'},
];
const c:NextConfig={poweredByHeader:false,reactStrictMode:true,
 async rewrites(){return{beforeFiles:[{source:'/',destination:'/preview.html'},{source:'/favicon.ico',destination:'/icon.png'}],afterFiles:[],fallback:[]}},
 async headers(){return[{source:'/:path*',headers:securityHeaders},{source:'/api/:path*',headers:[{key:'Cache-Control',value:'no-store'}]}]}};
export default c;
