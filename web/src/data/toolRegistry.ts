export interface ToolRegistryEntry {
  id: string;
  name: string;
  purpose: string;
  documentationUrl: string;
  accessMode: 'local-desktop' | 'local-cli' | 'browser';
  launchState: 'documentation-only' | 'workspace-not-connected';
}

// Only the tools actually declared by the current demo challenge are registered here.
// A documentation link is a real action; a desktop launch is deliberately not claimed.
export const TOOL_REGISTRY: ToolRegistryEntry[] = [
  {
    id: 'wireshark',
    name: 'Wireshark',
    purpose: 'Inspect packet captures and reconstruct DNS, TCP, and application-layer activity.',
    documentationUrl: 'https://www.wireshark.org/docs/wsug_html_chunked/',
    accessMode: 'local-desktop',
    launchState: 'workspace-not-connected',
  },
  {
    id: 'tshark',
    name: 'TShark',
    purpose: 'Optional command-line packet analysis and structured packet export.',
    documentationUrl: 'https://www.wireshark.org/docs/man-pages/tshark.html',
    accessMode: 'local-cli',
    launchState: 'documentation-only',
  },
];

export function findTool(toolName: string): ToolRegistryEntry | undefined {
  const normalized = toolName.toLowerCase().replace(/[^a-z0-9]/g, '');
  return TOOL_REGISTRY.find((tool) => tool.id === normalized || tool.name.toLowerCase().replace(/[^a-z0-9]/g, '') === normalized);
}
