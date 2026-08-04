import { PrivacySection, PrivacyTocItem } from "../type/Privacy";

export const PRIVACY_LAST_UPDATED = "June 2025";

export const PRIVACY_TOC: PrivacyTocItem[] = [
    { id: "overview", label: "Overview" },
    { id: "definitions", label: "I. Definitions" },
    { id: "collection", label: "II. Collection of Information" },
    { id: "use", label: "III. Use of Information" },
    { id: "cookies", label: "IV. Cookies & Usage" },
    { id: "disclosure", label: "V. Disclosure to Third Parties" },
    { id: "external-links", label: "VI. External Links" },
    { id: "rights", label: "VII. Your Rights" },
    { id: "security", label: "VIII. Security Precautions" },
    { id: "optout", label: "IX. Opt-Out Policy" },
    { id: "indemnity", label: "X. Indemnity" },
    { id: "providers", label: "XI. External Service Providers" },
    { id: "consent", label: "Final Consent" },
];

export const PRIVACY_SECTIONS: PrivacySection[] = [
    {
        id: "overview",
        heading: "Overview",
        paragraphs: [
            "We at JAIGURU JEWELLERS carry out our business from our retail stores and our website. We respect your concerns about privacy. To ensure better protection of your privacy, we provide this Privacy Policy explaining our information collection and disclosure policies, and the choices you make regarding how your information is collected and used.",
            "Please note that this Privacy Policy may be amended or updated from time to time to reflect changes in our practices or applicable law. We encourage you to read this Privacy Policy carefully and to regularly review it for any changes.",
            "By accessing the services provided on our Platform, you agree to the collection, use, sharing, and storage of your information by us in the manner described in this Privacy Policy.",
        ],
    },
    {
        id: "definitions",
        heading: "I. Definitions",
        bullets: [
            "We / Our / Us shall mean and refer to JAIGURU JEWELLERS.",
            "Website / Application shall mean and refer to our e-commerce website and mobile application.",
            "You / Your / User shall mean and refer to natural persons who use and avail the services of our Platform.",
            "Personal Information shall mean any personally identifiable information that we may collect, receive from you, or otherwise process in connection with your use of our Platform.",
            "Affiliate shall mean entities that provide services for our company but are not owned, operated, or maintained by our company.",
            "Cookies shall mean small files placed on your device by a website, containing details of your browsing history.",
            "Service Providers shall mean any natural or legal person who helps in processing the Personal Information held by the Company.",
        ],
    },
    {
        id: "collection",
        heading: "II. Collection of Information",
        paragraphs: [
            "During registration, we collect Personal Information from you such as:",
        ],
        subsections: [
            {
                label: "Registration Data",
                items: [
                    "Name",
                    "Email address",
                    "Date of birth",
                    "Gender",
                    "Billing address",
                    "Phone number",
                ],
            },
            {
                label: "Transaction Data",
                items: [
                    "First and last name",
                    "Email address",
                    "Contact details, including mobile phone numbers",
                    "PIN/ZIP code",
                    "Demographic profile (age, gender, date of birth, anniversary date, spouse's birthday, address)",
                    "Your opinions on services, products, features, etc.",
                ],
            },
            {
                label: "Usage & Device Data",
                items: [
                    "Device information",
                    "Domain server",
                    "Location information",
                    "IP address",
                    "Type of web browser",
                    "Network carrier",
                    "Pages you visit or access",
                    "Links you click",
                    "Number of times you access a page",
                    "Items you view, add to bag, or add to wishlist",
                ],
            },
        ],
    },
    {
        id: "use",
        heading: "III. Use of Information Collected",
        paragraphs: [
            "We use personal information to provide products and services on our Platform and for other standard business purposes. Collecting email addresses helps us improve your shopping experience.",
            "We also use your personal and contact information to:",
        ],
        bullets: [
            "Send registration confirmations, special offers, and recommendations based on previous orders, browsing history, and interests",
            "Communicate changes in service policies or terms of use",
            "Send order-related communications such as confirmations, renewal notices, invitations, and reminders",
            "Troubleshoot problems",
            "Collect outstanding payments",
            "Measure interest in our products and services",
            "Inform you about online and offline offers",
            "Customize your experience with us",
        ],
    },
    {
        id: "cookies",
        heading: "IV. Cookies and Their Usage",
        paragraphs: [
            "We use data collection tools such as cookies on certain pages of our Platform. Cookies are small files stored on your device that help us provide customized services. Some features are only available through cookies. Cookies may also be used to identify logged-in users.",
            "You may remove or reject cookies through your browser or device settings; however, this may affect your ability to use certain features of our Platform.",
        ],
        bullets: [
            "Third-party vendors, including Google, may use cookies to serve ads based on your visits to our Platform. You may opt out of interest-based advertising through Ads Settings.",
            "We use Google Analytics or similar tools, which allow Google and third parties to collect anonymous data for analytics and platform improvement, in addition to advertising cookies and anonymous identifiers.",
        ],
    },
    {
        id: "disclosure",
        heading: "V. Disclosure of Personal Information to Third Parties",
        paragraphs: [
            "We share your information on a need-to-know basis in the following circumstances:",
        ],
        bullets: [
            "Affiliates: We may share your personal information with third-party service providers such as hosting, email services, marketing, order fulfillment, payment processing, analytics, customer support, and surveys. These providers are obligated to protect your data under applicable law.",
            "Third-Party Service Providers: We may disclose personal information such as name, email, mobile number, device information, and network carrier for personalization and behavioral analytics.",
            "Advertising Service Providers: We use third parties to display advertisements on our Platform. Aggregate user data may be used to ensure relevant advertising.",
            "External Service Providers: We use shipping companies, resellers, business partners, and payment processors to fulfill orders. Their use of your data is governed by their respective privacy policies.",
            "Law and Order: We may disclose personal information when required by law or when necessary to protect our rights or comply with legal proceedings or court orders.",
        ],
    },
    {
        id: "external-links",
        heading: "VI. External Links on Our Platform",
        paragraphs: [
            "Our Platform may contain links to other websites. Once you leave our site, we do not control those websites and are not responsible for their privacy practices. This Privacy Policy does not apply to such websites. We recommend reviewing their privacy policies before providing any personal information.",
        ],
    },
    {
        id: "rights",
        heading: "VII. Rights to Confirmation, Modification, and Retention of Personal Information",
        paragraphs: [
            "You have the right to access, review, or correct the personal information we collect. You may also restrict or object to the processing of your personal data at any time.",
            "You may contact us at privacy@JAIGURUgems.com regarding your personal information. After registration, you may access or update the information you provided.",
            "If you believe any information we hold is incorrect or incomplete, you may contact us at the above email address, and we will correct it promptly.",
            "Even if you request deletion of your Personal Information, we may retain certain data as required to resolve disputes, troubleshoot issues, or enforce our terms and conditions. Due to technical and legal constraints, complete deletion from our systems may not always be possible.",
        ],
    },
    {
        id: "security",
        heading: "VIII. Security Precautions",
        paragraphs: [
            "Our Platform implements security measures and standards required under applicable law to protect against loss, misuse, or alteration of your information. When you access your account or make transactions, we use secure servers.",
            "However, no security system is completely secure. You agree that any security breach beyond our standard protective measures is at your own risk. We have a Privacy Incident and Personal Information Breach Management Policy in place and will notify you and relevant authorities where legally required.",
            "We continuously work to protect user information from unauthorized access, alteration, disclosure, or destruction.",
        ],
    },
    {
        id: "optout",
        heading: "IX. Opt-Out Policy",
        paragraphs: [
            "Users may opt out of receiving non-essential promotional or marketing communications from us or our partners after registration. You may also request changes to the frequency of communications.",
            "You may contact us at privacy@JAIGURUgems.com for assistance with these requests.",
        ],
    },
    {
        id: "indemnity",
        heading: "X. Indemnity",
        paragraphs: [
            "You agree to indemnify us in any dispute arising from:",
        ],
        bullets: [
            "Disclosure of personal information by you to third parties via our Platform or otherwise",
            "Your use of third-party websites, applications, or services",
        ],
    },
    {
        id: "providers",
        heading: "XI. External Service Providers",
        paragraphs: [
            "We use third-party service providers who collect, use, and disclose your information only to the extent necessary to perform their services for us. However, certain providers such as payment gateways and e-commerce services have their own privacy policies governing your data.",
            "We recommend reviewing their privacy policies to understand how your information is handled.",
            "We are not responsible for external links that redirect you away from our Platform.",
        ],
    },
    {
        id: "consent",
        heading: "Final Consent",
        paragraphs: [
            "BY USING OUR PLATFORM, YOU AGREE TO THE TERMS OF THIS PRIVACY POLICY. WE RESERVE THE RIGHT, AT OUR SOLE DISCRETION, TO MODIFY, UPDATE, OR REMOVE ANY PART OF THIS POLICY AT ANY TIME.",
        ],
    },
];
