const express = require("express");
const {
    newNote,
    getNote,
    updateNote,
    deleteNote,
    getAllNotes
} = require("../controllers/notesController");
const router = express.Router();

router.route("/").post(newNote).get(getAllNotes);
router.route("/:id").get(getNote)
                    .put(updateNote)
                    .delete(deleteNote);

module.exports = router;
