// Using hashmap and linked list for in-memory O(1) operation for each CRUD operation
// Note: This is a simplified example and does not persist data across server restarts.
// In a production environment, consider using a database for data persistence.
// Also, this implementation does not handle concurrency issues that may arise in a real-world scenario.
// Furthermore, the nextId could be reset to zero when the count exceeds Number.MAX_SAFE_INTEGER for long-running servers.
// This can be improved with more robust ID generation strategies.
const asyncErrorHandler = require("../middlewares/helpers/asyncErrorHandler");
const ErrorHandler = require("../utils/errorHandler");
let head = null;
let tail = null;
let notesMap = {};
let nextId = 1;

// Node class for Doubly Linked List
class ListNode {
  constructor(data) {
    this.data = data;
    this.prev = null;
    this.next = null;
  }
}

const addToList = (note) => {
  const newNode = new ListNode(note);
  if (!head) {
    head = tail = newNode;
  } else {
    tail.next = newNode;
    newNode.prev = tail;
    tail = newNode;
  }
};

const removeFromList = (note) => {
    if(!note) return;
    if(note.prev) note.prev.next = note.next;
    if(note.next) note.next.prev = note.prev;
    if(note === head) head = note.next;
    if(note === tail) tail = note.prev;
};

exports.newNote = asyncErrorHandler(async (req, res, next) => {
    console.log("Creating new note");
  const { content } = req.body;
   if (!content) {
    return next(new ErrorHandler("Content is required", 400));
  }
    const note = {
      id: nextId++,
      content: content
    };
    const noteNode = new ListNode(note);
    notesMap[note.id] = noteNode;
    addToList(noteNode);
  res.status(201).json({
    status: 'success',
    data: {
      id: note.id,
      content: note.content
    }
  });
});

exports.getNote = asyncErrorHandler(async (req, res, next) => {
    console.log("Fetching note with id:", req.params.id);
  const id = parseInt(req.params.id);
  if (isNaN(id) || id < 0 || id >= nextId || !notesMap[id]) {
    return next(new ErrorHandler("Note not found", 404));
  }
  const noteNode = notesMap[id];
  res.status(200).json({
    status: 'success',
    data: {
        id: id,
      content: noteNode.data.content
    }
  });
});

exports.updateNote = asyncErrorHandler(async (req, res, next) => {
  console.log("Updating note with id:", req.params.id);
  const id = parseInt(req.params.id);
  const { content } = req.body;
    if (isNaN(id) || id < 0 || id >= nextId || !notesMap[id]) {
    return next(new ErrorHandler("Note not found", 404));
    }
    if (!content) {
    return next(new ErrorHandler("Content is required", 400));
    }
    const noteNode = notesMap[id];
    noteNode.data = content;
  res.status(200).json({
    status: 'success',
    data: {
      id: id,
      content: noteNode.data.content
    }
  });
});

exports.deleteNote = asyncErrorHandler(async (req, res, next) => {
    const id = parseInt(req.params.id);
    console.log("Deleting note with id:", req.params.id);
    if (isNaN(id) || id < 0 || id >= nextId || !notesMap[id]) {
    return next(new ErrorHandler("Note not found", 404));
    }
    const noteNode = notesMap[id];
    removeFromList(noteNode);
    delete notesMap[id];
    res.status(200).json({
    status: 'success',
    message: 'Note deleted successfully'
    });
});

exports.getAllNotes = asyncErrorHandler(async (req, res, next) => {
  console.log("Fetching all notes");
  const notes = [];
  let current = head;
  while (current) {
    notes.push({
      id: current.data.id,
      content: current.data.content
    });
    current = current.next;
  }
  res.status(200).json({
    status: 'success',
    data: {
      notes
    }
  });
});
