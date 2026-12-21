#!/usr/bin/env python3
"""Builds Grade2_Reading_Workbook.pdf: BC Grade 2 English Language Arts (reading & literacy), mixed pictures/reading/writing."""
import sys
from reportlab.lib.utils import simpleSplit
from reportlab.platypus import Paragraph
from reportlab.lib.colors import Color, black, white

import build_workbook as B
import build_english as BE   # noqa: F401  (registers qline / write / passage drawers)
import build_social as BS    # noqa: F401  (registers pic / word / count / draw / diagram drawers)
import mixdraw  # noqa: F401
import ss2icons  # noqa: F401
import pheicons  # noqa: F401
import read_generators as RG
from english_generators import passage_sec
from generators import sec
from read_text import BANK
from build_workbook import (W, H, M, NAVY, TEAL, ORANGE, LIGHT, CREAM, MINT, GREY, SOFT, BLUE, BUL, SMALL)
from sticons import draw_icon

OUT = sys.argv[1] if len(sys.argv) > 1 else "Grade2_Reading_Workbook.pdf"
TITLE = "Grade 2 Reading & Literacy Workbook"
B.BOOK_TITLE = TITLE
B.STD_LABEL = "BC English Language Arts focus"
NAMES = {u: BANK[u]["title"] for u in range(1, 11)}
LEVEL = {1: "Starter", 2: "Starter", 3: "Starter", 4: "Building", 5: "Building", 6: "Building", 7: "Stretch", 8: "Stretch", 9: "Stretch", 10: "Challenge"}
FOCUS = {1: "Word patterns & phonics", 2: "Sentences & conventions", 3: "Story elements", 4: "Reading strategies", 5: "Text features & vocabulary", 6: "Text structures & purposes",
         7: "Language play", 8: "Story, identity & First Peoples", 9: "Questions & oral language", 10: "Writing process & spelling"}
for d, src in ((B.UNIT_NAMES, NAMES), (B.UNIT_LEVEL, LEVEL), (B.UNIT_CC, FOCUS)):
    d.clear()
    d.update(src)

LESSON = {
    1: dict(goal="I can read words by their patterns and word families.",
            terms=[("word family", "words with the same ending, like cat, hat and mat", None), ("rhyme", "words that sound the same at the end", None), ("vowel", "the letters a, e, i, o and u", None), ("sight word", "a word you know by heart, like the", None)],
            model=("Read and learn", "A fat cat sat on a mat. A rat ran past the cat. Cat, fat, sat, mat and rat all end in -at. They are in the same word family!"),
            notice="Change the first letter to make a new word: cat, bat, hat.",
            tryit=[("Change the c in cat to h:  ____", "hat"), ("Do cat and rat rhyme?  (yes / no)  ____", "yes"), ("Which one is a vowel?  (a / b / c)  ____", "a")]),
    2: dict(goal="I can read with expression and use capital letters and end marks.",
            terms=[("period", "ends a telling sentence", None), ("question mark", "ends an asking sentence", None), ("exclamation mark", "shows strong feeling", None), ("capital letter", "starts a sentence and a name", None)],
            model=("Read with expression", "Can we go to the park? Yes! Mia and I will run and play. We will have fun."),
            notice="Raise your voice a little at a question mark. Read an exclamation mark with excitement.",
            tryit=[("Where is my hat ____  (. / ?)", "?"), ("Hooray, we won ____  (. / !)", "!"), ("The dog is big ____  (. / ?)", ".")]),
    3: dict(goal="I can name the characters, setting and parts of a story.",
            terms=[("character", "a person or animal in a story", "boy"), ("setting", "where and when a story happens", "school"), ("plot", "what happens: beginning, middle, end", None), ("dialogue", "the words characters say", "talk")],
            model=("Read and learn", "On a snowy day in Whistler, Sam lost his mitten. \u201cOh no!\u201d he said. He looked everywhere. At last he found it in his backpack!"),
            notice="Who? Sam. Where and when? Whistler on a snowy day. Problem? A lost mitten. Solution? He found it.",
            tryit=[("Who is the character?  (Sam / Whistler)  ____", "Sam"), ("What is the problem?  (lost mitten / big snow)  ____", "lost mitten"), ("Where did he find it?  (backpack / bus)  ____", "backpack")]),
    4: dict(goal="I can use reading strategies to understand what I read.",
            terms=[("predict", "make a smart guess about what will happen", None), ("reread", "read a part again", "book"), ("retell", "say it in your own words", "talk"), ("main idea", "what a text is mostly about", None)],
            model=("Read and learn", "The sky is dark and the wind is blowing. Kai gets his raincoat. Soon the rain starts to fall."),
            notice="Ask yourself: Does it look right? Does it sound right? Does it make sense?",
            tryit=[("What will happen next?  (it will rain / it will snow)  ____", "it will rain"), ("Reading a part again is  (rereading / retelling)  ____", "rereading"), ("Telling it in your own words is  (predicting / retelling)  ____", "retelling")]),
    5: dict(goal="I can name book parts and use text features to find information.",
            terms=[("author", "the person who writes the book", "book"), ("illustrator", "the person who draws the pictures", "crayon"), ("table of contents", "a list of chapters and pages", None), ("heading", "words that tell what a part is about", None)],
            model=("Looking at a Book", "The title is Moose in the Mountains. The author is Lena Park and the illustrator is Tom Reyes. The table of contents shows Chapter 1 on page 3. A heading says, \u201cWhere Moose Lives.\u201d"),
            notice="Bold words, headings and diagrams help you find information fast.",
            tryit=[("Who draws the pictures?  (author / illustrator)  ____", "illustrator"), ("Where do you find the chapters?  (table of contents / title)  ____", "table of contents"), ("A heading tells what a ____ is about.  (part / cover)", "part")]),
    6: dict(goal="I can tell what different kinds of texts are for.",
            terms=[("letter", "writing sent to someone", "letter"), ("recipe", "tells how to make food", None), ("map", "shows where places are", None), ("list", "helps you remember things", None)],
            model=("A Letter", "Dear Grandma, Thank you for the warm toque. I wore it to the park today. Love, Nina"),
            notice="A letter starts with Dear and ends with the writer\u2019s name.",
            tryit=[("Who wrote the letter?  (Nina / Grandma)  ____", "Nina"), ("Which text tells how to make food?  (recipe / map)  ____", "recipe"), ("Which text shows where places are?  (list / map)  ____", "map")]),
    7: dict(goal="I can notice rhyme, sound words and similes in poems.",
            terms=[("rhyme", "words that sound alike at the end", None), ("alliteration", "words that start with the same sound", None), ("simile", "compares two things with like or as", None), ("riddle", "a puzzle you solve", None)],
            model=("A Poem", "Pitter, patter, drip and drop, / Rain is falling, will not stop. / My kitten is as soft as a pillow. / Buzz, buzz, buzz goes the bee."),
            notice="Poems can use rhyme, sound words and colour words to paint pictures with words.",
            tryit=[("Which word rhymes with drop?  (stop / rain)  ____", "stop"), ("As soft as a ____  (pillow / rock)", "pillow"), ("Which is a sound word?  (buzz / kitten)  ____", "buzz")]),
    8: dict(goal="I can share and listen to stories about me, my family and my community.",
            terms=[("oral story", "a story told out loud", "talk"), ("personal story", "a story about you", "family"), ("Elder", "a respected person who shares knowledge", "grandma"), ("permission", "saying yes before you share", None)],
            model=("My Name", "My name is Ravi. My grandma chose it. It means light. I write my name on my drawings. When I say my name, I feel proud. My name is part of my story."),
            notice="Stories can be told, written, sung or drawn. Ask permission before you share someone else\u2019s story.",
            tryit=[("Who chose Ravi\u2019s name?  (his grandma / his teacher)  ____", "his grandma"), ("A story told out loud is  (oral / written)  ____", "oral"), ("Before sharing someone\u2019s story, ask for  (permission / candy)  ____", "permission")]),
    9: dict(goal="I can ask questions, make guesses from clues, and connect to my own life.",
            terms=[("inference", "a smart guess using clues", None), ("why question", "asks for a reason", None), ("connection", "linking a text to your own life", None), ("tone", "how your voice sounds", "talk")],
            model=("Reading Faces", "Eli saw his friend Sam sitting alone. Sam\u2019s head was down and he was not smiling. Eli guessed that Sam was sad. \u201cDo you want to play?\u201d he asked."),
            notice="Clues in the words and pictures help you make a good inference.",
            tryit=[("What clue shows Sam is sad?  (head down / big smile)  ____", "head down"), ("What did Eli ask?  (Do you want to play? / Why is it blue?)  ____", "Do you want to play?"), ("A smart guess using clues is an  (inference / opinion)  ____", "inference")]),
    10: dict(goal="I can plan, write, fix and share my writing with Canadian spelling.",
             terms=[("plan", "think about what to write", None), ("draft", "your first try at writing", "crayon"), ("revise", "make your writing better", None), ("edit", "fix spelling and punctuation", None)],
             model=("Canadian Spelling", "Cal wrote about his favourite colour. He asked his neighbour to read it. Canadians spell colour, favourite and neighbour with ou."),
             notice="Plan, draft, revise, edit, share!",
             tryit=[("The Canadian spelling is  (colour / color)  ____", "colour"), ("Making writing better is  (revising / editing)  ____", "revising"), ("Fixing spelling is  (editing / planning)  ____", "editing")]),
}


def lesson(b, u):
    L = LESSON[u]
    c = b.c
    b.banner(f"Unit {u} Lesson: {NAMES[u]}", LEVEL[u])
    b.box(M, b.y, W - 2 * M, 26, MINT, Color(.6, .85, .8))
    c.setFillColor(TEAL)
    c.setFont("Helvetica-Bold", 11)
    c.drawString(M + 10, b.y - 17, "My goal:")
    c.setFillColor(black)
    c.setFont("Helvetica", 11)
    c.drawString(M + 66, b.y - 17, L["goal"][:100])
    b.y -= 36
    c.setFillColor(NAVY)
    c.setFont("Helvetica-Bold", 13)
    c.drawString(M, b.y - 12, "Words to know")
    b.y -= 20
    cw = (W - 2 * M - 12) / 2
    for i, (term, meaning, icon) in enumerate(L["terms"]):
        x = M + (i % 2) * (cw + 12)
        yt = b.y - (i // 2) * 62
        b.box(x, yt, cw, 56, LIGHT, SOFT)
        c.setFillColor(ORANGE)
        c.setFont("Helvetica-Bold", 12.5)
        c.drawString(x + 10, yt - 18, term)
        c.setFillColor(black)
        c.setFont("Helvetica", 10.5)
        tw = cw - (60 if icon else 20)
        for j, ln in enumerate(simpleSplit(meaning, "Helvetica", 10.5, tw)[:2]):
            c.drawString(x + 10, yt - 34 - j * 12.5, ln)
        if icon:
            draw_icon(c, icon, x + cw - 30, yt - 28, 38)
    b.y -= 130
    c.setFillColor(NAVY)
    c.setFont("Helvetica-Bold", 13)
    c.drawString(M, b.y - 12, "Read and learn")
    b.y -= 20
    title, text = L["model"]
    p = passage_sec(title, text)
    store, qn = [], 0
    qn = b.sections([p], qn, store, f"Unit {u} Lesson")
    b.box(M, b.y, W - 2 * M, 40, CREAM, Color(.9, .8, .5))
    c.setFillColor(ORANGE)
    c.setFont("Helvetica-Bold", 10.5)
    c.drawString(M + 10, b.y - 16, "Notice:")
    c.setFillColor(black)
    c.setFont("Helvetica", 10)
    for j, ln in enumerate(simpleSplit(L["notice"], "Helvetica", 10, W - 2 * M - 80)[:2]):
        c.drawString(M + 64, b.y - 16 - j * 12, ln)
    b.y -= 54
    c.setFillColor(NAVY)
    c.setFont("Helvetica-Bold", 13)
    c.drawString(M, b.y - 12, "Try it yourself!  (answers are in the back)")
    b.y -= 22
    store = []
    b.sections([sec("", "eq", [(t, a) for t, a in L["tryit"]], 1, 30)], 0, store, f"Unit {u} Lesson")
    b.answers.append((f"Unit {u} Lesson: Try it", store))
    b.page()


def cover(b):
    c = b.c
    c.setFillColor(NAVY)
    c.rect(0, 0, W, H, fill=1, stroke=0)
    cols = [ORANGE, TEAL, BLUE, Color(.95, .75, .2), Color(.85, .35, .45)]
    for i, k in enumerate(["book", "letter", "crayon", "talk", "ear", "tree", "computer", "grandma", "maple", "say_hello", "drum", "cake", "family", "flag_canada"]):
        x, y = 60 + (i % 7) * 82, 110 + (i // 7) * 92
        c.setFillColor(white)
        c.circle(x, y, 33, fill=1, stroke=0)
        c.setStrokeColor(cols[i % len(cols)])
        c.setLineWidth(4)
        c.circle(x, y, 33, fill=0, stroke=1)
        draw_icon(c, k, x, y, 46)
    c.setFillColor(white)
    c.setFont("Helvetica-Bold", 44)
    c.drawCentredString(W / 2, H - 170, "Grade 2")
    c.drawCentredString(W / 2, H - 222, "Reading & Literacy")
    c.drawCentredString(W / 2, H - 274, "Workbook")
    c.setFillColor(Color(1, .85, .5))
    c.setFont("Helvetica", 17)
    c.drawCentredString(W / 2, H - 316, "Read, think, talk and write \u2013 stories, poems and facts")
    c.setFillColor(white)
    c.setFont("Helvetica", 13)
    for i, t in enumerate(["10 units  \u2022  10 lessons  \u2022  100 daily practice sheets  \u2022  40 short readings",
                           "stories, poems, letters, recipes  \u2022  full answer key  \u2022  certificate"]):
        c.drawCentredString(W / 2, H - 358 - i * 20, t)
    c.roundRect(W / 2 - 150, H - 470, 300, 56, 10, fill=1, stroke=0)
    c.setFillColor(NAVY)
    c.setFont("Helvetica-Bold", 14)
    c.drawString(W / 2 - 138, H - 448, "This workbook belongs to:")
    c.setLineWidth(1)
    c.setStrokeColor(black)
    c.line(W / 2 - 138, H - 462, W / 2 + 138, H - 462)
    c.setFillColor(Color(.8, .85, .95))
    c.setFont("Helvetica", 8.5)
    c.drawCentredString(W / 2, 22, "Follows the BC Grade 2 English Language Arts curriculum. Not affiliated with Kumon.")
    b.page(footer=False)


def guide(b):
    c = b.c
    b.rec["guide"] = c.getPageNumber()
    b.banner("A Note for Parents & Teachers", "How to use this book")
    blocks = [
        ("A balanced reading book",
         ["Each sheet mixes <b>short readings</b> with <b>pictures, true/false, fill-in-the-blank (word bank), matching, short answers and writing</b>.",
          "Read aloud together first. Then let your child reread, retell and answer. <b>Rereading</b> and <b>retelling</b> are key reading strategies.",
          "Many writing answers have more than one right answer. The key gives samples: accept any answer that makes sense and is a complete sentence."]),
        ("The weekly rhythm (about 12 weeks, 5 days a week, 10\u201315 minutes)",
         ["<b>Lesson day:</b> learn the words to know, read the model text, try the three questions.",
          "<b>Days 1\u20134:</b> two practice sheets a day (Sheet A, then Sheet B). Day 2 and Day 4 each have a reading passage.",
          "<b>Day 5:</b> mixed review, writing, and a <b>Draw it!</b> box.",
          "<b>Goal:</b> 90% or better. Check with the answer key and fix mistakes together. Take the Check-Up after Unit 5 and the Final Test at the end."]),
        ("Stories and First Peoples cultures",
         ["Stories in Unit 8 are about families and community. Stories from First Peoples belong to their nations. Invite a local Elder or storyteller, and always ask permission before sharing a story.",
          "Read a little every day, and talk about what you read. Visit a library together."])]
    for head, items in blocks:
        c.setFillColor(TEAL)
        c.setFont("Helvetica-Bold", 12.5)
        c.drawString(M, b.y - 12, head)
        b.y -= 22
        for it in items:
            p = Paragraph(it, BUL)
            _, hh = p.wrap(W - 2 * M - 14, 10000)
            c.setFillColor(ORANGE)
            c.circle(M + 4, b.y - 8, 2.5, fill=1, stroke=0)
            p.drawOn(c, M + 6, b.y - hh)
            b.y -= hh + 1
        b.y -= 8
    b.box(M, b.y, W - 2 * M, 138, CREAM, Color(.9, .8, .5))
    q = Paragraph("<b>Follows the BC Grade 2 English Language Arts curriculum.</b> Big Ideas: language and story can be a source of creativity and joy; stories and other texts connect us to ourselves, "
                  "our families and our communities; everyone has a unique story to share; through listening and speaking we connect with others and share our world; playing with language helps us "
                  "discover how language works; curiosity and wonder lead us to new discoveries. Content covered: story elements (character, setting, plot, dialogue), text features and book vocabulary, "
                  "reading strategies (predicting, rereading, retelling, main idea, monitoring), word patterns and families, sentence structure, punctuation and capitalization, Canadian spelling, "
                  "text types (letters, recipes, maps, lists, web pages), language play, oral language and the writing process. Check your own curriculum for exact wording. "
                  "Kumon\u2019s own pages do not match its levels to school grades. Levels rise from <b>Starter</b> (Units 1\u20133) to <b>Building</b> (4\u20136), <b>Stretch</b> (7\u20139) and <b>Challenge</b> (10).", SMALL)
    _, hh = q.wrap(W - 2 * M - 20, 1000)
    q.drawOn(c, M + 10, b.y - 8 - hh)
    b.page()


SKILLS = ["Read words by their patterns and word families", "Use capital letters and end marks; read with expression", "Name characters, setting and parts of a story",
          "Use reading strategies: predict, reread, retell", "Use book parts and text features", "Tell what letters, recipes, maps and lists are for",
          "Notice rhyme, sound words and similes", "Share and listen to stories about me and my family", "Ask questions and make inferences", "Plan, write, revise and share my writing"]


def build(path, pages):
    b = B.Book(path, pages)
    cover(b)
    guide(b)
    B.contents(b, pages)
    B.tracker(b, SKILLS)
    for u in range(1, 11):
        b.rec[f"u{u}"] = b.c.getPageNumber()
        lesson(b, u)
        A, Bs = RG.unit_sheets(u, 0), RG.unit_sheets(u, 1)
        for sa, sb in zip(A, Bs):
            b.sheet(sa, f"Unit {u} \u2022 Day {sa['day']}", "A")
            b.sheet(sb, f"Unit {u} \u2022 Day {sb['day']}", "B")
        if u == 5:
            b.rec["checkup"] = b.c.getPageNumber()
            b.sheet(RG.checkup_a(), "")
    b.rec["final"] = b.c.getPageNumber()
    b.sheet(RG.final_test(), "")
    B.certificate(b)
    B.answer_key(b)
    b.c.save()
    return b.rec


if __name__ == "__main__":
    rec = build(OUT, {})
    rec = build(OUT, rec)
    print("pages:", rec)
