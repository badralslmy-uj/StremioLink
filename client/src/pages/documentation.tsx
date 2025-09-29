import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function Documentation() {
  return (
    <div className="p-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-foreground mb-2">API Documentation</h2>
        <p className="text-muted-foreground">Complete guide to using the Stremio Proxy Server API</p>
      </div>

      <div className="space-y-8">
        {/* Overview */}
        <Card>
          <CardHeader>
            <CardTitle>Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              The Stremio Proxy Server provides a simple REST API to fetch streaming links and subtitles for episodes. 
              All responses are returned in JSON format.
            </p>
            <div className="code-block rounded-md p-4">
              <h4 className="font-medium text-foreground mb-2">Base URL</h4>
              <code className="text-sm text-primary">http://localhost:5000</code>
            </div>
          </CardContent>
        </Card>

        {/* Streams Endpoint */}
        <Card>
          <CardHeader>
            <CardTitle>Get Streaming Links</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-medium text-foreground mb-2">Endpoint</h4>
              <div className="code-block rounded-md p-4">
                <div className="flex items-center space-x-2">
                  <Badge className="bg-green-500 text-black">GET</Badge>
                  <code className="text-primary">/api/streams/:id</code>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-medium text-foreground mb-2">Parameters</h4>
              <div className="overflow-x-auto">
                <table className="w-full border border-border rounded-md">
                  <thead className="bg-muted/20">
                    <tr>
                      <th className="text-left py-2 px-4 font-medium text-foreground">Parameter</th>
                      <th className="text-left py-2 px-4 font-medium text-foreground">Type</th>
                      <th className="text-left py-2 px-4 font-medium text-foreground">Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-t border-border">
                      <td className="py-2 px-4 text-sm text-primary font-mono">id</td>
                      <td className="py-2 px-4 text-sm text-muted-foreground">string</td>
                      <td className="py-2 px-4 text-sm text-muted-foreground">Episode ID (format: imdb_id:season:episode)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <h4 className="font-medium text-foreground mb-2">Example Request</h4>
              <div className="code-block rounded-md p-4">
                <pre className="text-sm text-foreground">
                  <code>curl -X GET "http://localhost:5000/api/streams/tt1234567:1:1"</code>
                </pre>
              </div>
            </div>

            <div>
              <h4 className="font-medium text-foreground mb-2">Example Response</h4>
              <div className="code-block rounded-md p-4">
                <pre className="text-sm text-foreground">
                  <code>{`{
  "success": true,
  "streams": [
    {
      "title": "1080p | WebRip",
      "url": "https://example.com/stream.m3u8",
      "quality": "1080p",
      "size": "2.1 GB",
      "addon": "torrentio"
    }
  ],
  "meta": {
    "episodeId": "tt1234567:1:1",
    "timestamp": "2024-01-15T10:30:00Z"
  }
}`}</code>
                </pre>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Subtitles Endpoint */}
        <Card>
          <CardHeader>
            <CardTitle>Get Subtitles</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-medium text-foreground mb-2">Endpoint</h4>
              <div className="code-block rounded-md p-4">
                <div className="flex items-center space-x-2">
                  <Badge className="bg-green-500 text-black">GET</Badge>
                  <code className="text-primary">/api/subtitles/:id</code>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-medium text-foreground mb-2">Example Response</h4>
              <div className="code-block rounded-md p-4">
                <pre className="text-sm text-foreground">
                  <code>{`{
  "success": true,
  "subtitles": [
    {
      "language": "en",
      "label": "English",
      "url": "https://example.com/subtitles/en.vtt"
    },
    {
      "language": "es",
      "label": "Spanish", 
      "url": "https://example.com/subtitles/es.vtt"
    }
  ],
  "meta": {
    "episodeId": "tt1234567:1:1",
    "timestamp": "2024-01-15T10:30:00Z"
  }
}`}</code>
                </pre>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* React Integration */}
        <Card>
          <CardHeader>
            <CardTitle>React/TypeScript Integration</CardTitle>
          </CardHeader>
          <CardContent>
            <div>
              <h4 className="font-medium text-foreground mb-2">Example Usage</h4>
              <div className="code-block rounded-md p-4">
                <pre className="text-sm text-foreground">
                  <code>{`// types.ts
interface StreamResponse {
  success: boolean;
  streams: Array<{
    title: string;
    url: string;
    quality: string;
    size: string;
    addon: string;
  }>;
}

// api.ts
export const getStreams = async (episodeId: string): Promise<StreamResponse> => {
  const response = await fetch(\`/api/streams/\${episodeId}\`);
  return response.json();
};

// Component usage
const [streams, setStreams] = useState<StreamResponse | null>(null);

useEffect(() => {
  getStreams('tt1234567:1:1').then(setStreams);
}, []);`}</code>
                </pre>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
