import {expect} from 'chai';
import OptionParser from './../src/OptionParser';

function parse(argv) {
  return new OptionParser().parse(['node', 'script.js'].concat(argv));
}

describe('Command Line Interface', () => {
  it('when no transforms given, throws error', () => {
    expect(() => {
      parse([]);
    }).to.throw('No transforms specified :(');
  });

  it('when single transforms given, enables it', () => {
    const options = parse(['-t', 'class']);
    expect(options.transforms).to.deep.equal([
      'class',
    ]);
  });

  it('when --transform=let,no-strict,commonjs given, enables only these transforms', () => {
    const options = parse(['--transform', 'let,no-strict,commonjs']);
    expect(options.transforms).to.deep.equal([
      'let',
      'no-strict',
      'commonjs',
    ]);
  });

  it('accepts any transform name (transform names are validated later)', () => {
    const options = parse(['--transform', 'unknown']);
    expect(options.transforms).to.deep.equal(['unknown']);
  });

  it('by default reads STDIN and writes to STDOUT', () => {
    const options = parse(['-t', 'class']);
    expect(options.inFile).to.equal(undefined);
    expect(options.outFile).to.equal(undefined);
    expect(options.replace).to.equal(undefined);
  });

  it('when existing <filename> given reads <filename> and writes to STDOUT', () => {
    const options = parse(['-t', 'class', 'lib/io.js']);
    expect(options.inFile).to.equal('lib/io.js');
    expect(options.outFile).to.equal(undefined);
    expect(options.replace).to.equal(undefined);
  });

  it('when not-existing <filename> given raises error', () => {
    expect(() => {
      parse(['-t', 'class', 'missing.js']);
    }).to.throw('File missing.js does not exist.');
  });

  it('when more than one <filename> given raises error', () => {
    expect(() => {
      parse(['-t', 'class', 'lib/io.js', 'lib/transformer.js']);
    }).to.throw('Use --replace to transform multiple input files in place.');
  });

  it('when --out-file <filename> given writes <filename> and reads STDIN', () => {
    const options = parse(['-t', 'class', '--out-file', 'some/file.js']);
    expect(options.inFile).to.equal(undefined);
    expect(options.outFile).to.equal('some/file.js');
    expect(options.replace).to.equal(undefined);
  });

  it('when --replace <dirname> given transforms all files in glob pattern', () => {
    const options = parse(['-t', 'class', '--replace', '*.js']);
    expect(options.inFile).to.equal(undefined);
    expect(options.outFile).to.equal(undefined);
    expect(options.replace).to.deep.equal(['*.js']);
  });

  it('accepts multiple files, directories and globs after --replace', () => {
    const options = parse(['-t', 'class', '--replace', 'index.js', 'src/', 'test/*.js']);
    expect(options.inFile).to.equal(undefined);
    expect(options.replace).to.deep.equal(['index.js', 'src/**/*.js', 'test/*.js']);
  });

  it('when --replace used together with input file, raises error', () => {
    expect(() => {
      parse(['-t', 'class', 'index.js', '--replace', 'lib/']);
    }).to.throw('The --replace and plain input file options cannot be used together.');
  });

  it('when --replace used together with output file, raises error', () => {
    expect(() => {
      parse(['-t', 'class', '--replace', 'lib/', '-o', 'some/file.js']);
    }).to.throw('The --replace and --out-file options cannot be used together.');
  });

  it('when --replace used with existing dir name, turns it into glob pattern', () => {
    const options = parse(['-t', 'class', '--replace', 'lib/']);
    expect(options.inFile).to.equal(undefined);
    expect(options.outFile).to.equal(undefined);
    expect(options.replace).to.deep.equal(['lib/**/*.js']);
  });
});
