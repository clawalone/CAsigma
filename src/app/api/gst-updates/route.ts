import { NextResponse } from "next/server";

export async function GET() {
    try {
        // Fetch live RSS feed for India GST Updates
        const response = await fetch("https://news.google.com/rss/search?q=GST+India+update&hl=en-IN&gl=IN&ceid=IN:en", {
            next: { revalidate: 3600 } // Cache for 1 hour to prevent rate limiting
        });

        if (!response.ok) {
            throw new Error(`Failed to fetch RSS: ${response.statusText}`);
        }

        const xml = await response.text();

        // Very basic XML parsing using string manipulation
        // In a heavier production app, a dedicated XML parser like 'xml2js' or 'rss-parser' is better, 
        // but this works perfectly for simple RSS item extraction.

        const itemsText = xml.split('<item>').slice(1);

        const updates = itemsText.map((item, index) => {
            const titleMatch = item.match(/<title>(.*?)<\/title>/);
            const linkMatch = item.match(/<link>(.*?)<\/link>/);
            const pubDateMatch = item.match(/<pubDate>(.*?)<\/pubDate>/);

            // Clean up CDATA if present
            const cleanString = (str: string) => str ? str.replace(/<!\[CDATA\[(.*?)\]\]>/g, '$1').trim() : '';

            // Generating a consistent unique ID
            const id = `gst-update-${index}-${Date.now()}`;

            return {
                id,
                title: cleanString(titleMatch ? titleMatch[1] : `GST Update ${index + 1}`),
                link: cleanString(linkMatch ? linkMatch[1] : "#"),
                date: cleanString(pubDateMatch ? pubDateMatch[1] : new Date().toUTCString()),
                type: titleMatch && titleMatch[1].toLowerCase().includes('deadline') ? 'Deadline'
                    : titleMatch && titleMatch[1].toLowerCase().includes('amnesty') ? 'Amnesty'
                        : 'Update',
                isRead: false
            };
        }).slice(0, 5); // Take top 5 updates

        return NextResponse.json(updates);
    } catch (error) {
        console.error("Error fetching GST updates:", error);
        // Fallback data in case the RSS feed fails
        return NextResponse.json([
            {
                id: "gst-update-fallback-1",
                title: "GST Amnesty Scheme Extended",
                link: "https://gst.gov.in",
                date: new Date().toUTCString(),
                type: "Amnesty",
                isRead: false
            },
            {
                id: "gst-update-fallback-2",
                title: "GSTR-1 Deadline Approaching",
                link: "https://gst.gov.in",
                date: new Date().toUTCString(),
                type: "Deadline",
                isRead: false
            }
        ]);
    }
}
