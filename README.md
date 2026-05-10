# SafeWay

## 🚦 Project Overview

SafeWay is an innovative full-stack web application meticulously engineered to significantly enhance road safety and situational awareness for drivers and travelers across the Fès-Meknès region of Morocco. This platform leverages the power of crowdsourcing to gather and disseminate real-time incident reports from its registered user base. These reports encompass a wide array of critical road conditions, including road closures, flooding, accidents, snow blockages, and Gendarmerie checkpoints. All reported incidents are then dynamically presented on an interactive map, which is further enriched with live and historical weather data to provide a comprehensive view of current and anticipated road conditions.

Beyond its primary function as an information display system, SafeWay incorporates a sophisticated and structured incentive model. Users are financially rewarded for each verified incident report they submit, fostering a vibrant and engaged community that actively contributes to road safety. Furthermore, a premium subscription tier is available, unlocking advanced features such as immediate SMS alerts for critical incidents, a 2x reward multiplier for submitted reports, and in-depth historical climate analytics for more informed travel planning. The platform is developed with strict adherence to Moroccan legal frameworks, including Law 09-08 on personal data protection, Law 31-08 on consumer rights, and Law 05-20 on cybersecurity, ensuring all data is securely hosted within Morocco.

## ✨ Features

*   **Real-time Incident Reporting:** Crowdsourced reports on road closures, flooding, accidents, snow blockages, and Gendarmerie checkpoints.
*   **Interactive Map Display:** Visualize incidents and weather data on a dynamic map interface.
*   **Live & Historical Weather Data:** Integrated weather information for enhanced situational awareness.
*   **Incentive Program:** Monetary rewards for verified incident reports to encourage community participation.
*   **Premium Subscription:**
    *   **SMS Alerts:** Instant notifications for critical road conditions.
    *   **2x Reward Multiplier:** Increased earnings for premium users.
    *   **Detailed Historical Climate Analytics:** Access to in-depth weather patterns for better planning.
*   **User Authentication:** Secure registration and login for contributors.
*   **Data Security & Compliance:** Adherence to Moroccan Laws 09-08, 31-08, and 05-20, with local data hosting.

## 🛠️ Technology Stack

SafeWay is built using a modern and robust technology stack to ensure performance, scalability, and a rich user experience. Based on the provided file structure, the frontend utilizes:

*   **Frontend:**
    *   **React:** A declarative, component-based JavaScript library for building user interfaces.
    *   **TypeScript:** A superset of JavaScript that adds static types, enhancing code quality and maintainability.
    *   **Vite:** A next-generation frontend tooling that provides an extremely fast development experience.
    *   **HTML/CSS:** Standard web technologies for structuring and styling the application.
    *   **i18n:** Internationalization support for multi-language capabilities.
    *   **Service Workers:** For Progressive Web App (PWA) features, enabling offline capabilities and faster loading.

*   **Backend:** Please specify the backend technologies used (e.g., Node.js with Express, Python with Django/Flask, etc.).

*   **Database:** Please specify the database system used (e.g., PostgreSQL, MongoDB, MySQL, etc.).

## 🚀 Getting Started

To get a local copy up and running, follow these simple steps.

### Prerequisites

Ensure you have the following installed on your development machine:

*   Node.js (LTS version recommended)
*   npm or Yarn (for package management)

### Installation

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/your-username/SafeWay.git
    cd SafeWay
    ```
2.  **Install frontend dependencies:**
    ```bash
    npm install  # or yarn install
    ```
3.  **Configure environment variables:**
    Create a `.env.local` file in the root directory based on `.env.example` and fill in your specific configurations (e.g., API keys, database connection strings). This file should not be committed to version control.
    ```
    # Example .env.local content
    VITE_APP_API_URL=http://localhost:3000/api
    # Add other necessary environment variables here, e.g., database credentials, API keys
    ```

### Running the Application

1.  **Start the development server:**
    ```bash
    npm run dev  # or yarn dev
    ```
    The application should now be accessible in your browser, typically at `http://localhost:5173`.

## ⚖️ Legal Compliance

SafeWay is committed to upholding the highest standards of legal compliance and data privacy, particularly within the Moroccan regulatory landscape:

*   **Law 09-08 (Personal Data Protection):** All personal data collected and processed by SafeWay adheres strictly to the provisions of Moroccan Law 09-08, ensuring user consent, data minimization, and secure processing.
*   **Law 31-08 (Consumer Protection):** The platform's terms of service, premium subscription offerings, and user interactions are designed to comply with consumer rights as stipulated by Moroccan Law 31-08.
*   **Law 05-20 (Cybersecurity):** Robust cybersecurity measures are implemented to protect the platform and user data from cyber threats, in accordance with Moroccan Law 05-20.
*   **Local Data Hosting:** All application data is hosted within Morocco to ensure compliance with national data sovereignty requirements.

## 🤝 Contributing

Contributions are what make the open-source community such an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

If you have a suggestion that would make this better, please fork the repo and create a pull request. You can also open an issue with the tag "enhancement".
Don't forget to give the project a star! ⭐

1.  Fork the Project
2.  Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3.  Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4.  Push to the Branch (`git push origin feature/AmazingFeature`)
5.  Open a Pull Request


