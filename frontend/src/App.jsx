
import { useEffect, useRef, useState } from "react";
import TransactionHistory from "./components/TransactionHistory";
import { parsePriceUpdate } from "./utils/priceCommandParser";
import {
  getProducts,
  previewBill,
  confirmBill,
  updateProductPrice,
} from "./services/api";
import {
  Mic,
  MicOff,
  ShoppingBasket,
  Volume2,
  CheckCircle,
  XCircle,
  LoaderCircle,
  Plus,
  Trash2,
} from "lucide-react";
import "./App.css";

// Converts the spoken command into product quantities.


function parseCommand(transcript, products) {
  const text = transcript
    .toLowerCase()
    .replace(/\bk\s+g\b/g, "kg")
    .replace(/\bkgs?\b/g, "kg")
    .replace(/\bkilos?\b/g, "kg")
    .replace(/\bkilograms?\b/g, "kg")
    .replace(/\bgms?\b/g, "g")
    .replace(/\bgrams?\b/g, "g")
    .replace(/किलो/g, "kg")
    .replace(/ग्राम/g, "g");

  const quantityPattern = /(\d+(?:\.\d+)?)\s*(kg|g)\b/gi;
  const matches = [...text.matchAll(quantityPattern)];

  if (!matches.length) {
    throw new Error(
      "Quantity not recognized. Try: 1 kg rice or 500 grams rice."
    );
  }

  // English, Hinglish and Hindi product names.
  const aliases = {
    "rice": ["rice", "chawal", "चावल"],
    "wheat": ["wheat", "gehun", "गेहूं", "aata", "atta"],
    "dal": ["dal", "daal", "lentils", "दाल"],
    "sugar": ["sugar", "cheeni", "चीनी"],

    "chana dal": ["chana dal", "chana daal", "चना दाल"],
    "moong dal": ["moong dal", "moong daal", "मूंग दाल"],
    "toor dal": ["toor dal", "tuvar dal", "arhar dal", "अरहर दाल"],
    "urad dal": ["urad dal", "udad dal", "उड़द दाल"],
    "masoor dal": ["masoor dal", "मसूर दाल"],

    "besan": ["besan", "gram flour", "बेसन"],
    "atta": ["atta", "आटा"],
    "maida": ["maida", "मैदा"],
    "suji": ["suji", "sooji", "semolina", "सूजी"],
    "poha": ["poha", "flattened rice", "पोहा"],

    "salt": ["salt", "namak", "नमक"],
    "jaggery": ["jaggery", "gur", "gud", "गुड़"],
    "potato": ["potato", "potatoes", "aloo", "आलू", "aalu"],
    "onion": ["onion", "onions", "pyaz", "pyaaz", "प्याज"],
    "tomato": ["tomato", "tomatoes", "tamatar", "टमाटर"]
  };

  // Match longer names first so "Chana Dal" is not matched as "Dal".
  const candidates = products
    .flatMap((product) => {
      const name = product.name.toLowerCase();
      const productAliases = aliases[name] || [name];

      return productAliases.map((alias) => ({
        product,
        alias: alias.toLowerCase()
      }));
    })
    .sort((a, b) => b.alias.length - a.alias.length);

  const parsedItems = [];

  matches.forEach((match, index) => {
    const quantity = Number(match[1]);
    const unit = match[2].toLowerCase();

    const start = match.index + match[0].length;
    const end =
      index + 1 < matches.length
        ? matches[index + 1].index
        : text.length;

    const spokenProduct = text
      .slice(start, end)
      .replace(
        /\b(aur|and|add|karo|kar|do|please|to|the|of|ko|mein|daalo|jodo)\b/gi,
        " "
      )
      .replace(/[,.]/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    const matched = candidates.find(({ alias }) =>
      spokenProduct.includes(alias)
    );

    if (!matched) {
      throw new Error(
        `Product "${spokenProduct}" was not found.`
      );
    }

    const quantityGrams =
      unit === "kg" ? quantity * 1000 : quantity;

    if (
      !Number.isFinite(quantityGrams) ||
      quantityGrams <= 0 ||
      !Number.isInteger(quantityGrams) ||
      quantityGrams > 100000
    ) {
      throw new Error("Please provide a valid quantity.");
    }

    const existing = parsedItems.find(
      (item) => item.productId === matched.product.id
    );

    if (existing) {
      existing.quantityGrams += quantityGrams;
    } else {
      parsedItems.push({
        productId: matched.product.id,
        quantityGrams
      });
    }
  });

  return parsedItems;
}



function App() {
  const [products, setProducts] = useState([]);
  const [items, setItems] = useState([]);
  const [transcript, setTranscript] = useState("");
  const [preview, setPreview] = useState(null);
  const [listening, setListening] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [language, setLanguage] = useState("en-IN");
  const [historyRefreshKey, setHistoryRefreshKey] = useState(0);
  const [pendingPriceUpdate, setPendingPriceUpdate] = useState(null);

  const recognitionRef = useRef(null);

  useEffect(() => {
    loadProducts();

    return () => {
      recognitionRef.current?.stop();
      window.speechSynthesis?.cancel();
    };
  }, []);

  async function loadProducts() {
    try {
      const data = await getProducts();
      setProducts(data);
    } catch (err) {
      setError(
        "Unable to load products. Check whether Spring Boot is running."
      );
    }
  }

  async function processPriceUpdate(text) {
    setError("");
    setMessage("");

    try {
      const update = parsePriceUpdate(text, products);

      if (!update) {
        return false;
      }

      setPendingPriceUpdate(update);

      speak(
        `${update.productName} currently costs ${update.oldPrice} rupees per kilogram. Do you want to change it to ${update.newPrice} rupees per kilogram? Please confirm.`
      );

      setMessage("Price update preview generated. Please confirm.");
      return true;
    } catch (err) {
      setError(err.message || "Unable to understand price update.");
      return true;
    }
  }

  async function confirmPriceUpdate() {
    if (!pendingPriceUpdate || loading) return;

    try {
      setLoading(true);
      setError("");

      await updateProductPrice(
        pendingPriceUpdate.productId,
        pendingPriceUpdate.newPrice
      );

      const productName = pendingPriceUpdate.productName;

      setPendingPriceUpdate(null);

      await loadProducts();

      setMessage(`${productName} price updated successfully!`);
      speak(`${productName} price updated successfully.`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update product price."
      );
    } finally {
      setLoading(false);
    }
  }

  function cancelPriceUpdate() {
    setPendingPriceUpdate(null);
    setError("");
    setMessage("Price update cancelled.");
    speak("Price update cancelled.");
  }

  function speak(text) {
    if (!("speechSynthesis" in window)) return;

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language;
    utterance.rate = 0.9;

    window.speechSynthesis.speak(utterance);
  }


  async function processCommand(text) {
    setError("");
    setMessage("");

    try {
      const parsed = parseCommand(text, products);

      const mergedItems = items.map((item) => ({ ...item }));

      parsed.forEach((newItem) => {
        const existing = mergedItems.find(
          (item) => item.productId === newItem.productId
        );

        if (existing) {
          existing.quantityGrams += newItem.quantityGrams;
        } else {
          mergedItems.push({ ...newItem });
        }
      });

      setItems(mergedItems);
      setPreview(null);
      setLoading(true);

      const result = await previewBill({
        items: mergedItems,
      });

      setPreview(result);

      const amount = Number(result.totalAmount).toFixed(2);

      setMessage(
        "Items added successfully. You can add more or confirm the bill."
      );

      speak(
        `Items added. Your current bill total is ${amount} rupees. Tap the microphone to add more, or say confirm to save.`
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }


  async function saveBill() {
    if (!items.length || !preview) {
      setError("Please calculate the bill before saving.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setMessage("");

      const result = await confirmBill({ items });

      console.log("Bill saved:", result);

      setHistoryRefreshKey((key) => key + 1);
      setMessage("Bill saved successfully!");
      speak("Your bill has been saved successfully.");

      setItems([]);
      setPreview(null);
      setTranscript("");
    } catch (err) {
      console.error("Save bill error:", err.response?.data || err);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to save bill. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  function cancelBill() {
    setItems([]);
    setPreview(null);
    setTranscript("");
    setError("");
    setMessage("Bill cancelled.");
    speak("Bill cancelled.");
  }

  function startListening() {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError(
        "Speech recognition is not supported in this browser. Try Chrome."
      );
      return;
    }

    if (loading) return;

    setError("");
    setMessage("");

    const recognition = new SpeechRecognition();
    recognition.lang = language;
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognitionRef.current = recognition;

    recognition.onstart = () => setListening(true);

    recognition.onresult = async (event) => {
      const spokenText = event.results[0][0].transcript
        .trim();

      setTranscript(spokenText);

      const command = spokenText.toLowerCase();

      // 1. Handle pending price update confirmation.
      if (pendingPriceUpdate) {
        if (
          /\b(confirm|yes|save|haan|han|ha|kar do|sahi hai)\b/.test(command)
        ) {
          await confirmPriceUpdate();
          return;
        }

        if (/\b(cancel|no|nahi|nahin|mat karo)\b/.test(command)) {
          cancelPriceUpdate();
          return;
        }

        setError('Please say "confirm" or "cancel".');
        return;
      }

      // 2. Handle existing bill confirmation.
      // Handle bill confirmation.
      if (
        preview &&
        /\b(confirm|yes|save|haan|han|ha|kar do|sahi hai)\b/.test(command)
      ) {
        await saveBill();
        return;
      }

      // Handle bill cancellation.
      if (
        preview &&
        /\b(cancel|no|nahi|nahin|mat karo)\b/.test(command)
      ) {
        cancelBill();
        return;
      }

      // Any other command will continue to product processing.

      // 3. Detect a price update before processing a billing command.
      const isPriceUpdate = await processPriceUpdate(spokenText);

      if (isPriceUpdate) return;

      // 4. Otherwise, process the normal billing command.
      await processCommand(spokenText);
    };

    recognition.onerror = (event) => {
      setError(`Voice recognition error: ${event.error}`);
      setListening(false);
    };

    recognition.onend = () => {
      setListening(false);
    };

    try {
      recognition.start();
    } catch {
      setListening(false);
      setError("Microphone could not start. Please try again.");
    }
  }

  function updateQuantity(productId, quantity) {
    const grams = Number(quantity);

    setItems((current) =>
      current.map((item) =>
        item.productId === productId
          ? { ...item, quantityGrams: grams }
          : item
      )
    );

    setPreview(null);
    setMessage("");
  }

  function addProduct(productId) {
    setItems((current) => {
      const existing = current.find(
        (item) => item.productId === productId
      );

      if (existing) {
        return current.map((item) =>
          item.productId === productId
            ? { ...item, quantityGrams: item.quantityGrams + 500 }
            : item
        );
      }

      return [
        ...current,
        { productId, quantityGrams: 500 },
      ];
    });

    setPreview(null);
  }

  function removeProduct(productId) {
    setItems((current) =>
      current.filter((item) => item.productId !== productId)
    );
    setPreview(null);
  }


  async function generatePreview() {
    if (!items.length || loading) return;

    const validItems = items.filter(
      (item) =>
        Number.isInteger(Number(item.quantityGrams)) &&
        Number(item.quantityGrams) > 0
    );

    if (validItems.length !== items.length) {
      setError("Please enter a valid quantity for every product.");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");
    setPreview(null);

    try {
      const result = await previewBill({
        items: validItems,
      });

      setPreview(result);
      setMessage("Bill preview generated successfully.");

      speak(
        `Your total bill is ${Number(result.totalAmount).toFixed(2)} rupees.`
      );
    } catch (err) {
      console.error("Bill preview error:", err.response?.data || err);

      setError(
        err.response?.data?.message ||
        "Unable to calculate bill. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }


  const getProduct = (id) =>
    products.find((product) => product.id === id);

  return (
    <div className="app">
      <header className="header">
        <div className="brand">
          <ShoppingBasket size={30} />
          <div>
            <h1>VoiceLedger</h1>
            <p>Smart billing for your shop</p>
          </div>
        </div>

        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          aria-label="Voice language"
          className="languageOptions"
        >
          <option value="en-IN">English / Hinglish</option>
          <option value="hi-IN">Hindi</option>
        </select>
      </header>

      <main>
        <section className="hero">
          <p className="eyebrow">YOUR VOICE-FIRST SHOP ASSISTANT</p>
          <h2>Billing made simple.</h2>
          <p>
            Speak naturally. Let VoiceLedger calculate your bill.
          </p>

          <button
            className={`mic-button ${listening ? "active" : ""}`}
            onClick={startListening}
            disabled={loading || listening}
          >
            {listening ? (
              <MicOff size={30} />
            ) : (
              <Mic size={30} />
            )}
          </button>

          <p className="mic-label">
            {listening
              ? "Listening... Speak now"
              : "Tap the microphone to start"}
          </p>

          <div className="example">
            Try: "500 grams rice aur 1 kilo dal add karo"
          </div>

          {transcript && (
            <div className="transcript">
              <strong>You said:</strong> {transcript}
            </div>
          )}
        </section>

        {error && <div className="alert error">{error}</div>}
        {message && <div className="alert success">{message}</div>}

        {pendingPriceUpdate && (
          <section className="panel price-update-preview">
            <h3>Confirm price update</h3>

            <div className="price-change-row">
              <strong>{pendingPriceUpdate.productName}</strong>
              <span>
                ₹{pendingPriceUpdate.oldPrice.toFixed(2)} / kg
              </span>
              <span>→</span>
              <strong>
                ₹{pendingPriceUpdate.newPrice.toFixed(2)} / kg
              </strong>
            </div>

            <p>
              Are you sure you want to update this product's price?
            </p>

            <button
              className="confirm-button"
              onClick={confirmPriceUpdate}
              disabled={loading}
            >
              <CheckCircle size={18} />
              Confirm price update
            </button>

            <button
              className="cancel-button"
              onClick={cancelPriceUpdate}
              disabled={loading}
            >
              <XCircle size={18} />
              Cancel update
            </button>

            <button
              className="voice-confirm-button"
              onClick={startListening}
              disabled={loading || listening}
            >
              <Volume2 size={17} />
              Confirm by voice
            </button>
          </section>
        )}

        <section className="content-grid">
          <div className="panel">
            <div className="section-heading">
              <h3>Available products</h3>
              <span>{products.length} products</span>
            </div>

            {products.map((product) => (
              <div className="product-row" key={product.id}>
                <div>
                  <strong>{product.name}</strong>
                  <p>
                    ₹{Number(product.pricePerKg).toFixed(2)} / kg
                  </p>
                </div>

                <button
                  className="add-button"
                  onClick={() => addProduct(product.id)}
                >
                  <Plus size={17} /> Add 500g
                </button>
              </div>
            ))}
          </div>

          <div className="panel">
            <div className="section-heading">
              <h3>Current bill</h3>
              <span>{items.length} items</span>
            </div>

            {items.length === 0 ? (
              <p className="empty">
                No items yet. Use your voice or add products.
              </p>
            ) : (
              items.map((item) => {
                const product = getProduct(item.productId);
                if (!product) return null;

                return (
                  <div className="bill-row" key={item.productId}>
                    <div className="bill-info">
                      <strong>{product.name}</strong>
                      <p>
                        ₹{Number(product.pricePerKg).toFixed(2)} / kg
                      </p>
                    </div>

                    <input
                      type="number"
                      min="1"
                      max="100000"
                      value={item.quantityGrams}
                      onChange={(e) =>
                        updateQuantity(
                          item.productId,
                          e.target.value
                        )
                      }
                      aria-label={`${product.name} quantity in grams`}
                    />

                    <span>g</span>

                    <button
                      className="remove-button"
                      onClick={() => removeProduct(product.id)}
                      aria-label={`Remove ${product.name}`}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                );
              })
            )}

            <button
              className="secondary-button"
              onClick={generatePreview}
              disabled={!items.length || loading}
            >
              {loading ? (
                <LoaderCircle className="spin" size={18} />
              ) : (
                "Calculate bill"
              )}
            </button>

            {preview && (
              <div className="preview">
                <h3>Bill preview</h3>

                {preview.items.map((item, index) => (
                  <div className="preview-row" key={index}>
                    <span>
                      {item.productName} ({item.quantityGrams}g)
                    </span>
                    <strong>
                      ₹{Number(item.amount).toFixed(2)}
                    </strong>
                  </div>
                ))}

                <div className="total">
                  <span>Total</span>
                  <strong>
                    ₹{Number(preview.totalAmount).toFixed(2)}
                  </strong>
                </div>

                <button
                  className="confirm-button"
                  onClick={saveBill}
                  disabled={loading}
                >
                  <CheckCircle size={18} />
                  Confirm and save
                </button>

                <button
                  className="cancel-button"
                  onClick={cancelBill}
                  disabled={loading}
                >
                  <XCircle size={18} />
                  Cancel bill
                </button>

                <button
                  className="voice-confirm-button"
                  onClick={startListening}
                  disabled={loading || listening}
                >
                  <Volume2 size={17} />
                  Confirm by voice
                </button>
              </div>
            )}
          </div>
          <TransactionHistory refreshKey={historyRefreshKey} />
        </section>
      </main>

      <footer>
        VoiceLedger · Built for India's local businesses
      </footer>
    </div>
  );
}

export default App;
