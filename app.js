// Chart setup
const chart = LightweightCharts.createChart(
    document.getElementById('chart'),
    {
        width: window.innerWidth,
        height: 500,
        layout: { backgroundColor: '#111', textColor: 'white' },
        grid: {
            vertLines: { color: '#222' },
            horzLines: { color: '#222' },
        }
    }
);

let candleSeries = chart.addCandlestickSeries();

// WebSocket (Deriv)
const ws = new WebSocket("wss://ws.binaryws.com/websockets/v3?app_id=1089");
const symbol = "R_75";

// Default timeframe = 1s
let timeframe = 1;
let currentCandle = null;

ws.onopen = () => {
    ws.send(JSON.stringify({ ticks: symbol }));
};

ws.onmessage = (msg) => {
    const data = JSON.parse(msg.data);
    if (!data.tick) return;

    const price = data.tick.quote;
    const tickTime = data.tick.epoch;

    const candleTime = Math.floor(tickTime / timeframe) * timeframe;

    if (!currentCandle || currentCandle.time !== candleTime) {
        currentCandle = {
            time: candleTime,
            open: price,
            high: price,
            low: price,
            close: price,
        };
        candleSeries.update(currentCandle);
    } else {
        currentCandle.close = price;
        currentCandle.high = Math.max(currentCandle.high, price);
        currentCandle.low = Math.min(currentCandle.low, price);
        candleSeries.update(currentCandle);
    }
};

// Timeframe buttons
document.querySelectorAll("#timeframes button").forEach(btn => {
    btn.addEventListener("click", () => {
        const newTf = parseInt(btn.dataset.tf);

        timeframe = newTf;

        // Highlight active button
        document.querySelectorAll("#timeframes button")
            .forEach(b => b.classList.remove("active"));
        btn.classList.add("active");

        // Reset chart
        candleSeries = chart.addCandlestickSeries();
        currentCandle = null;
    });
});
