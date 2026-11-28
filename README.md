# VoiceLedger 🧾🎙️

**A voice-first billing assistant built for India's neighbourhood kirana stores.**

VoiceLedger helps small shopkeepers create bills using natural voice commands instead of manually searching for products and entering quantities.

Speak in English, Hindi or Hinglish, add multiple products, preview the bill, and confirm before saving.

## 🚀 Problem Statement

Many small retail shopkeepers still calculate bills manually. This can take time, interrupt customer interactions and lead to calculation errors.

VoiceLedger aims to simplify this process through a voice-first billing experience designed around everyday kirana store workflows.

## ✨ Features

- **Voice-based billing:** Add products using natural speech.
- **Multiple products:** Add several items in one voice command.
- **Continuous voice sessions:** Start the microphone again to add more products without losing existing items.
- **English, Hindi and Hinglish:** Designed for familiar language interactions.
- **Voice-based price updates:** Update product prices through voice commands.
- **Bill preview:** Review quantities, item amounts and the total before confirming.
- **Confirmation before saving:** Reduce accidental transactions caused by speech recognition errors.
- **Transaction history:** View previously saved bills.
- **Persistent storage:** Store products and confirmed bills in PostgreSQL.

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, JavaScript |
| Backend | Java 17, Spring Boot |
| Database | PostgreSQL 17 |
| API communication | REST APIs, Axios |
| Voice input | Browser Speech Recognition |
| Voice output | Browser Speech Synthesis |
| Reverse proxy | Nginx |
| Containerization | Docker, Docker Compose |

## 🏗️ Architecture

```text
             Shopkeeper
                  |
                  v
          React Frontend
                  |
          Voice Recognition
                  |
                  v
             Nginx
                  |
             /api proxy
                  |
                  v
          Spring Boot API
                  |
             JPA / Hibernate
                  |
                  v
             PostgreSQL
```

Docker Compose starts the frontend, backend and database together.

## ⚡ Getting Started

### Prerequisites

- Docker Desktop installed and running
- Docker Compose
- Google Chrome or another browser supporting the required speech APIs
- Microphone access

### Run the application

Clone the repository:

```bash
git clone https://github.com/Rahulgupta02/voiceledger.git
```

Navigate to the project:

```bash
cd voiceledger
```

Start the complete application:

```bash
docker compose up
```

Docker Compose builds and starts the frontend, backend and PostgreSQL services.

Open the application:

**http://localhost:5173**

Allow microphone access when prompted.

### Stop the application

Press `Ctrl + C`, or run:

```bash
docker compose down
```

To remove the database volume and its stored data as well:

```bash
docker compose down -v
```

**Warning:** This deletes the persisted database data.

## 🎙️ Example Voice Commands

Try these commands:

```text
500 grams rice and 1 kg wheat
```

```text
Add 2 kg potato and 500 grams chana dal
```

You can start another microphone session to add more products to the same bill.

Review the bill and say:

```text
Confirm
```

You can also use voice commands to update product prices.

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/products` | Retrieve products |
| PUT | `/api/products/{id}/price` | Update product price |
| POST | `/api/bills/preview` | Preview a bill |
| POST | `/api/bills/confirm` | Confirm and save a bill |
| GET | `/api/bills` | Retrieve transaction history |

## 🗄️ Database

VoiceLedger uses PostgreSQL to store:

- Product information and prices
- Confirmed bills
- Individual bill items
- Quantities and calculated amounts
- Transaction timestamps

Sample product prices are initialized for demonstration purposes. They are manually maintained and are not live market prices.

## 🇮🇳 Real-World India Impact

VoiceLedger is designed for neighbourhood kirana stores and small retailers in India.

Its voice-first approach aims to:

- Reduce repetitive manual billing work.
- Make digital billing easier for shopkeepers comfortable with speaking rather than typing.
- Support familiar language interactions.
- Maintain digital transaction records.
- Make everyday retail workflows simpler and faster.

## ⚠️ Current Limitations

- Voice recognition depends on browser support and microphone permissions.
- Speech recognition may require an internet connection depending on the browser.
- Product prices are manually maintained.
- Sample product data is provided for demonstration.
- Customer credit and WhatsApp payment reminders are not currently implemented.

## 🔐 Development Configuration

The Docker Compose configuration uses demonstration database credentials for local development. Do not reuse these credentials in production deployments.

## 👨‍💻 Author

**Rahul Gupta**

Built as part of the Scaler × Wispr Flow India Runs on Voice Hackathon.

