import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

const DATA_FILE_PATH = path.join(process.cwd(), 'data.txt');

// GET - Read all items from data.txt
export async function GET() {
  try {
    const data = await fs.readFile(DATA_FILE_PATH, 'utf-8');
    const content = JSON.parse(data);
    return NextResponse.json(content);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to read data' },
      { status: 500 }
    );
  }
}

// POST - Add new item
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { heading, paragraph } = body;

    if (!heading || !paragraph) {
      return NextResponse.json(
        { error: 'Heading and paragraph are required' },
        { status: 400 }
      );
    }

    const data = await fs.readFile(DATA_FILE_PATH, 'utf-8');
    const items = JSON.parse(data);

    const newId = items.length > 0 ? Math.max(...items.map((item: any) => item.id)) + 1 : 1;
    const newItem = { id: newId, heading, paragraph };

    // Add new item at the TOP (beginning) of the array
    items.unshift(newItem);

    await fs.writeFile(DATA_FILE_PATH, JSON.stringify(items, null, 2), 'utf-8');

    return NextResponse.json(newItem, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to add data' },
      { status: 500 }
    );
  }
}

// PUT - Update an item
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, heading, paragraph } = body;

    if (!id || !heading || !paragraph) {
      return NextResponse.json(
        { error: 'ID, heading and paragraph are required' },
        { status: 400 }
      );
    }

    const data = await fs.readFile(DATA_FILE_PATH, 'utf-8');
    const items = JSON.parse(data);

    const index = items.findIndex((item: any) => item.id === id);
    if (index === -1) {
      return NextResponse.json(
        { error: 'Item not found' },
        { status: 404 }
      );
    }

    items[index] = { id, heading, paragraph };

    await fs.writeFile(DATA_FILE_PATH, JSON.stringify(items, null, 2), 'utf-8');

    return NextResponse.json(items[index]);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to update data' },
      { status: 500 }
    );
  }
}

// DELETE - Delete an item
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = parseInt(searchParams.get('id') || '0');

    if (!id) {
      return NextResponse.json(
        { error: 'ID is required' },
        { status: 400 }
      );
    }

    const data = await fs.readFile(DATA_FILE_PATH, 'utf-8');
    const items = JSON.parse(data);

    const filteredItems = items.filter((item: any) => item.id !== id);

    if (filteredItems.length === items.length) {
      return NextResponse.json(
        { error: 'Item not found' },
        { status: 404 }
      );
    }

    await fs.writeFile(DATA_FILE_PATH, JSON.stringify(filteredItems, null, 2), 'utf-8');

    return NextResponse.json({ message: 'Deleted successfully' });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to delete data' },
      { status: 500 }
    );
  }
}
