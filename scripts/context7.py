"""Context7 MCP / REST client using Windows system proxy settings via urllib.

Credentials are optional for public limits and read only from the process environment.
They are never accepted as command arguments or written to output.
"""
import argparse
import json
import os
from pathlib import Path
import sys
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen


def request(url, payload=None, mcp=False):
    headers = {'Accept': 'application/json, text/event-stream' if mcp else 'application/json'}
    api_key = os.environ.get('CONTEXT7_API_KEY')
    if api_key:
        headers['CONTEXT7_API_KEY' if mcp else 'Authorization'] = api_key if mcp else 'Bearer ' + api_key
    if payload is not None:
        headers['Content-Type'] = 'application/json'
    req = Request(url, data=json.dumps(payload).encode() if payload is not None else None, headers=headers)
    with urlopen(req, timeout=60) as response:
        text = response.read().decode('utf-8')
        if 'text/event-stream' in response.headers.get('Content-Type', ''):
            messages = [json.loads(line[6:]) for line in text.splitlines() if line.startswith('data: ')]
            return next((item for item in messages if item.get('id') == 1), messages[-1])
        if response.headers.get('Content-Type', '').startswith('application/json'):
            return json.loads(text)
        return text


def call_mcp(tool, arguments):
    result = request('https://mcp.context7.com/mcp', {
        'jsonrpc': '2.0', 'id': 1, 'method': 'tools/call',
        'params': {'name': tool, 'arguments': arguments},
    }, mcp=True)
    if 'error' in result:
        raise ValueError(json.dumps(result['error'], ensure_ascii=False))
    result = result['result']
    if result.get('isError'):
        raise ValueError(json.dumps(result, ensure_ascii=False))
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('operation', choices=['tools', 'resolve-library-id', 'query-docs', 'search', 'context'])
    parser.add_argument('--library-name')
    parser.add_argument('--library-id')
    parser.add_argument('--query')
    parser.add_argument('--version')
    parser.add_argument('--format', choices=['txt', 'json'], default='json')
    parser.add_argument('--output', type=Path)
    args = parser.parse_args()
    if args.operation == 'tools':
        result = request('https://mcp.context7.com/mcp', {'jsonrpc': '2.0', 'id': 1, 'method': 'tools/list', 'params': {}}, mcp=True)
    else:
        if not args.query:
            parser.error('--query is required')
        search = args.operation in ['search', 'resolve-library-id']
        if search and not args.library_name:
            parser.error('--library-name is required')
        if not search and not args.library_id:
            parser.error('--library-id is required; resolve the library name first')
        if args.operation in ['resolve-library-id', 'query-docs']:
            params = {'query': args.query, 'libraryName' if search else 'libraryId': args.library_name if search else args.library_id}
            if args.version:
                params['version'] = args.version
            result = call_mcp(args.operation, params)
        else:
            params = {'query': args.query, 'libraryName' if search else 'libraryId': args.library_name if search else args.library_id}
            if not search:
                params['type'] = args.format
            path = '/libs/search' if search else '/context'
            result = request('https://context7.com/api/v2' + path + '?' + urlencode(params))
    text = result if isinstance(result, str) else json.dumps(result, ensure_ascii=False, indent=2)
    if args.output:
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_text(text + '\n', encoding='utf-8')
        print('Saved Context7 response: ' + str(args.output))
    else:
        # Windows consoles may not have a Unicode output encoding.
        sys.stdout.buffer.write((text + '\n').encode('utf-8'))


if __name__ == '__main__':
    try:
        main()
    except HTTPError as error:
        print(f'Context7 HTTP {error.code}.', file=sys.stderr)
        if error.code in [401, 403, 429]:
            print('Complete Context7 OAuth sign-in, or supply CONTEXT7_API_KEY in the process environment for REST access.', file=sys.stderr)
        sys.exit(1)
    except (URLError, ValueError, TimeoutError) as error:
        print(f'Context7 request failed: {type(error).__name__}', file=sys.stderr)
        sys.exit(1)
