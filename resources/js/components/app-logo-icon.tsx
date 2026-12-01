import { SVGAttributes } from 'react';

export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    return (
        <svg {...props} viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
            <path d="M30 6H10v5l9 9-9 9v5h20v-6H18l8-8-8-8h12V6Z" />
        </svg>
    );
}
