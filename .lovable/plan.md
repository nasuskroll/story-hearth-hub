# Moving the family app off Lovable

These steps happen in your settings. No changes to the app are needed.

## 1. Copy the app to GitHub
- Open Project settings -> Git, connect GitHub, and Lovable will create a new private copy of the app there.
- That copy includes all the app's features, plus the setup instructions for your database (its tables, rules and relationship types).

## 2. Export the family data
- More -> Database -> Manage -> Settings -> Export data. This downloads profiles, invitations, relationships, stories and gallery entries.
- Download any photos and videos you want to keep separately. The export doesn't include them.

## 3. Set up the new home (done outside Lovable)
- Create your own database account and run the database setup instructions from the GitHub copy.
- Import the exported data into it, and upload the photos and videos.
- Point the app at the new database, then put the app online with a hosting service such as Vercel or Netlify.
- Family members will need to sign up again or reset their passwords, because sign-in accounts don't move over.
- The email invitation feature needs its own email service account in the new setup.

## Heads up
Steps 1 and 2 are easy. Step 3 is technical and is usually done by a developer. Staying on Lovable avoids all of it.
