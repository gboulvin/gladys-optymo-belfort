# Optymo Belfort

Follow the next buses of the Optymo network (Belfort, France) in Gladys. The data comes from the public Optymo real-time service (cloud): no account and no API key are needed.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Optymo Belfort** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

Open the **Configuration** tab and fill in:

- **Stop code**: the code of your stop, as in the address of the Optymo real-time page (`ar=...`), for example `gare`.
- **Line** (optional): only follow one line at this stop.
- **Alert threshold**: minutes before arrival that fire the _Bus approaching_ trigger (5 by default).
- **Refresh interval**: how often the stop is read (one minute minimum).

The **Test the stop** button checks that Optymo answers for your stop.

## Usage

The integration creates one device for the configured stop, with two sensors: **Next bus in** (minutes, with history) and **Next bus** (line and destination). A bus shown as "A l'approche" counts as 0 minutes. When no bus is announced, the minutes keep their last value.

## Scenes and dashboards

- **Trigger "Bus approaching"**: fires once when the next bus gets within the alert threshold. Filter by stop or line; the scene gets the stop, line, destination and minutes left.
- **Action "Get the next bus"**: looks up the next bus of any stop (default: the configured one) and returns whether one was found, the minutes left, the line and the destination.
- **Widget "Next buses"**: lists the next passages of the stop on your dashboard, with a refresh button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-optymo-belfort/issues).
