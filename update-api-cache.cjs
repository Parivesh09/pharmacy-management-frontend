const fs = require('fs');
const path = require('path');

const servicesDir = path.join(__dirname, 'src/services');
const files = fs.readdirSync(servicesDir).filter(f => f.endsWith('.js') && f !== 'apiBase.js' && f !== 'userSlice.js' && f !== 'serializeQueryArgs.js');

const importStatement = "import { serializeQueryArgsWithCompanyId } from '../utils/serializeQueryArgs';\n";
const serializeArg = "serializeQueryArgs: serializeQueryArgsWithCompanyId,";

files.forEach(file => {
  const filePath = path.join(servicesDir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  
  // Skip if already has the import
  if (content.includes('serializeQueryArgsWithCompanyId')) {
    console.log(`Skipping ${file} - already updated`);
    return;
  }
  
  // Add import after the last import line
  const importRegex = /(import.*from ['"][^'"]*['"];)\n/;
  const lastImportMatch = content.match(new RegExp(importRegex.source, 'g'));
  if (lastImportMatch) {
    const lastImport = lastImportMatch[lastImportMatch.length - 1];
    const idx = content.lastIndexOf(lastImport);
    if (idx !== -1) {
      content = content.slice(0, idx + lastImport.length) + '\n' + importStatement + content.slice(idx + lastImport.length);
    }
  }
  
  // Add serializeQueryArgs to builder.query calls that have companyId in query
  // Pattern: builder.query({ query: ({ ... } = {}, companyId) => ({ ... }), providesTags: [...]
  content = content.replace(
    /(builder\.query\(\{\s*query:\s*\(\{\s*[^}]*\}\s*=\s*\{\},\s*companyId\)\s*=>\s*\{[\s\S]*?\}),\s*providesTags:/g,
    (match) => match.replace('providesTags:', 'serializeQueryArgs: serializeQueryArgsWithCompanyId,\n      providesTags:')
  );
  
  // Also handle the case where query args don't have companyId destructured but the function receives it
  content = content.replace(
    /(builder\.query\(\{\s*query:\s*\(\{\s*[^}]*\}\s*=\s*\{\}\)\s*=>\s*\{[\s\S]*?\}),\s*providesTags:/g,
    (match) => {
      // Only add if it doesn't already have serializeQueryArgs
      if (match.includes('serializeQueryArgs')) return match;
      return match.replace('providesTags:', 'serializeQueryArgs: serializeQueryArgsWithCompanyId,\n      providesTags:');
    }
  );
  
  fs.writeFileSync(filePath, content);
  console.log(`Updated ${file}`);
});

console.log('Done!');