import {
    faFacebook,
    faGithub,
    faGoogle,
    faInstagram,
    faLinkedinIn,
    faSquareXTwitter,
    faYoutube,
} from "@fortawesome/free-brands-svg-icons";
import { IconDefinition } from "@fortawesome/fontawesome-common-types"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";


type SocialNetworkIcons = {
    [key: string]: {
        icon: IconDefinition;
        classes: string;
    };
};

type SocialNetworks = {
    [key: string]: string;
};

// Definición del types para el objeto de icons
let icons: SocialNetworkIcons = {
    "social_twitter": { icon: faSquareXTwitter, classes: "social-link2" },
    "social_facebook": { icon: faFacebook, classes: "social-link3" },
    "social_github": { icon: faGithub, classes: "social-link5" },
    "social_linkedin": { icon: faLinkedinIn, classes: "social-link4" },
    "social_youtube": { icon: faYoutube, classes: "social-link5" },
    "social_googleplus": { icon: faGoogle, classes: "social-link2" },
    "social_instagram": { icon: faInstagram, classes: "social-link1" }
};

// Componente SocialNetworks usado para mostrar iconos de redes sociales obtenidos de backend
export default function SocialNetworks({ social_networks }: { social_networks: SocialNetworks }) {
    return (
        <>
            {
                Object.entries(social_networks)
                    .filter(([key, value]) => value)
                    .map(([key, value], index) => {
                        const { icon, classes } = icons[key];
                        return (
                            <a key={index} className={`${classes}`} href={value} target="_blank" rel="noopener noreferrer">
                                <FontAwesomeIcon
                                    icon={icon}
                                    className="size-8 sm:size-14"
                                    size="4x"
                                    style={{ color: "#ffffff" }}
                                />
                            </a>
                        );
                    })
            }
        </>
    );
}